#!/usr/bin/env node
// Read-only NekoVM status page/API at /manage. Node.js built-ins only.
// Keep QMP on a private Unix socket (directory mode 0700, socket mode 0600).
// Never expose QMP itself or this dashboard directly to the public Internet.
import http from "node:http";
import fsSync from "node:fs";
import os from "node:os";
import fs from "node:fs/promises";
import path from "node:path";
import { timingSafeEqual } from "node:crypto";
import net from "node:net";
import process from "node:process";

const HOST = process.env.MANAGE_HOST ?? "127.0.0.1";
const PORT = Number(process.env.MANAGE_PORT ?? "8088");
const QMP_SOCKET = process.env.QMP_SOCKET ?? "/run/nekovm/qmp.sock";
const MANAGE_USER = process.env.MANAGE_USER ?? "nekovm";
const MANAGE_PASSWORD = process.env.MANAGE_PASSWORD;
const DISK_IMAGE = process.env.DISK_IMAGE ?? "disk.img";
const QMP_TIMEOUT_MS = 2500;

if (HOST !== "127.0.0.1" && HOST !== "::1") throw new Error("MANAGE_HOST must be loopback (127.0.0.1 or ::1).");
if (!Number.isInteger(PORT) || PORT < 1 || PORT > 65535) throw new Error("MANAGE_PORT must be a valid TCP port.");
if (!MANAGE_PASSWORD || MANAGE_PASSWORD.length < 20) throw new Error("Set MANAGE_PASSWORD to a random secret of at least 20 characters.");
if (!path.isAbsolute(QMP_SOCKET)) throw new Error("QMP_SOCKET must be an absolute path in a private service-owned directory.");

const html = `<!doctype html>
<html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="referrer" content="no-referrer"><title>NekoVM | Manage</title>
<style>
:root{color-scheme:dark;font:15px system-ui,sans-serif;background:#101418;color:#e7edf2}body{max-width:960px;margin:0 auto;padding:24px}h1{margin:0 0 6px}.muted{color:#aab6c2}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:12px;margin:22px 0}.card{background:#1b232b;border:1px solid #34414c;border-radius:12px;padding:16px}.label{color:#aab6c2;font-size:13px}.value{font-size:22px;font-weight:650;margin-top:8px;overflow-wrap:anywhere}#status{padding:12px;border-radius:8px;background:#202a32}button{padding:9px 13px;border-radius:8px;border:1px solid #546575;background:#253544;color:inherit;cursor:pointer}button:focus-visible{outline:2px solid #82c7ff;outline-offset:2px}pre{white-space:pre-wrap;overflow-wrap:anywhere}
</style></head><body><h1>Quản lý NekoVM</h1><p class="muted">Bảng trạng thái chỉ đọc. Số liệu host và VM được phân biệt rõ; metric QMP tùy theo phiên bản QEMU.</p><button id="refresh" type="button">Làm mới</button> <span id="updated" class="muted"></span><div id="status" role="status" aria-live="polite">Đang tải…</div><main id="metrics" class="grid"></main><details><summary>JSON trạng thái</summary><pre id="raw"></pre></details>
<script src="/manage/app.js" defer></script>
</body></html>`;

const clientJs = `
const metrics=document.querySelector('#metrics'),status=document.querySelector('#status'),updated=document.querySelector('#updated'),raw=document.querySelector('#raw');
const fmtBytes=n=>Number.isFinite(n)?new Intl.NumberFormat(undefined,{style:'unit',unit:'gigabyte',unitDisplay:'short',maximumFractionDigits:2}).format(n/1e9):'Không khả dụng';
const show=(label,value)=>{const card=document.createElement('section');card.className='card';const l=document.createElement('div');l.className='label';l.textContent=label;const v=document.createElement('div');v.className='value';v.textContent=String(value??'Không khả dụng');card.append(l,v);metrics.append(card)};
async function refresh(){status.textContent='Đang cập nhật…';try{const r=await fetch('/manage/api/status',{cache:'no-store',credentials:'same-origin'});if(!r.ok)throw new Error('HTTP '+r.status);const d=await r.json();metrics.replaceChildren();show('Trạng thái VM',d.vm.status);show('Số vCPU',d.vm.vcpus??'Không khả dụng');show('CPU VM / năng lực host',d.vm.cpuPercent==null?'Đang lấy mẫu/không khả dụng':d.vm.cpuPercent.toFixed(1)+'%');show('RAM cấu hình VM',fmtBytes(d.vm.ramBytes));show('Disk image',d.vm.disk?.path??'Không khả dụng');show('Dung lượng logic disk',fmtBytes(d.vm.disk?.virtualBytes));show('Dung lượng đã cấp disk',fmtBytes(d.vm.disk?.actualBytes));show('CPU host',d.host.cpuPercent==null?'Đang lấy mẫu/không khả dụng':d.host.cpuPercent.toFixed(1)+'%');show('RAM host đã dùng / tổng',fmtBytes(d.host.ramUsedBytes)+' / '+fmtBytes(d.host.ramTotalBytes));show('Filesystem lưu disk trống / tổng',fmtBytes(d.host.diskFreeBytes)+' / '+fmtBytes(d.host.diskTotalBytes));status.textContent=d.vm.error?'Một phần dữ liệu VM không khả dụng: '+d.vm.error:'Đã tải trạng thái. QMP không chứng minh hệ điều hành/desktop guest đã sẵn sàng.';updated.textContent='Cập nhật lúc '+new Date(d.timestamp).toLocaleTimeString();raw.textContent=JSON.stringify(d,null,2)}catch(e){status.textContent='Không tải được trạng thái: '+(e instanceof Error?e.message:'lỗi yêu cầu')}}
document.querySelector('#refresh').addEventListener('click',refresh);refresh();setInterval(refresh,5000);
`;

function unauthorized(res) {
  res.writeHead(401, {
    "WWW-Authenticate": 'Basic realm="NekoVM management", charset="UTF-8"',
    "Cache-Control": "no-store",
    "Content-Type": "text/plain; charset=utf-8",
  });
  res.end("Authentication required.\n");
}

function safeEqual(a, b) {
  const aa = Buffer.from(a);
  const bb = Buffer.from(b);
  return aa.length === bb.length && timingSafeEqual(aa, bb);
}

function isAuthenticated(req) {
  const header = req.headers.authorization ?? "";
  const match = /^Basic ([A-Za-z0-9+/]+=*)$/.exec(header);
  if (!match) return false;
  let decoded;
  try { decoded = Buffer.from(match[1], "base64").toString("utf8"); } catch { return false; }
  const split = decoded.indexOf(":");
  if (split < 0) return false;
  const user = decoded.slice(0, split);
  const password = decoded.slice(split + 1);
  return safeEqual(user, MANAGE_USER) && safeEqual(password, MANAGE_PASSWORD);
}

function qmpCommand(socketPath, command, args = {}) {
  return new Promise((resolve, reject) => {
    let socket;
    let buffer = "";
    let greetingSeen = false;
    let commandSent = false;
    let done = false;
    const timer = setTimeout(() => finish(new Error("QMP request timed out")), QMP_TIMEOUT_MS);
    const finish = (error, value) => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      socket?.destroy();
      error ? reject(error) : resolve(value);
    };
    try {
      const socketInfo = fsSync.lstatSync(socketPath);
      const directoryInfo = fsSync.lstatSync(path.dirname(socketPath));
      const uid = process.getuid?.();
      if (uid === undefined || !socketInfo.isSocket() || socketInfo.uid !== uid || (socketInfo.mode & 0o077) !== 0) {
        throw new Error("QMP socket must be a private socket owned by this service user (mode 0600 or stricter)");
      }
      if (!directoryInfo.isDirectory() || directoryInfo.uid !== uid || (directoryInfo.mode & 0o077) !== 0) {
        throw new Error("QMP socket directory must be owned by this service user (mode 0700 or stricter)");
      }
      socket = net.connect(socketPath);
    }
    catch (error) { finish(error); return; }
    socket.setEncoding("utf8");
    socket.on("error", error => finish(error));
    socket.on("close", () => { if (!done) finish(new Error("QMP socket closed before response")); });
    socket.on("data", chunk => {
      buffer += chunk;
      if (buffer.length > 1024 * 1024) return finish(new Error("QMP response exceeded size limit"));
      let newline;
      while ((newline = buffer.indexOf("\n")) >= 0) {
        const line = buffer.slice(0, newline).trim();
        buffer = buffer.slice(newline + 1);
        if (!line) continue;
        let message;
        try { message = JSON.parse(line); } catch { return finish(new Error("Invalid JSON from QMP")); }
        if (message.QMP && !greetingSeen) {
          greetingSeen = true;
          socket.write(JSON.stringify({ execute: "qmp_capabilities" }) + "\r\n");
          continue;
        }
        if (message.return !== undefined && !commandSent) {
          commandSent = true;
          socket.write(JSON.stringify({ execute: command, arguments: args, id: "status" }) + "\r\n");
          continue;
        }
        if (message.id === "status") {
          if (message.error) finish(new Error(message.error.desc ?? "QMP command failed"));
          else finish(null, message.return);
        }
      }
    });
  });
}

let previousCpu = null;
function hostCpuPercent() {
  const current = os.cpus().reduce((acc, cpu) => {
    for (const [key, value] of Object.entries(cpu.times)) acc[key] = (acc[key] ?? 0) + value;
    return acc;
  }, {});
  const idle = current.idle ?? 0;
  const total = Object.values(current).reduce((sum, value) => sum + value, 0);
  const result = previousCpu && total > previousCpu.total
    ? Math.max(0, Math.min(100, 100 * (1 - (idle - previousCpu.idle) / (total - previousCpu.total))))
    : null;
  previousCpu = { idle, total };
  return result;
}

let previousVmCpu = null;
async function vmCpuPercent(cpus) {
  if (process.platform !== "linux" || !Array.isArray(cpus)) return null;
  const tids = cpus.map(cpu => cpu["thread-id"]).filter(tid => Number.isInteger(tid) && tid > 0);
  if (!tids.length) return null;
  try {
    const stat = await fs.readFile("/proc/stat", "utf8");
    // Linux /proc/stat guest and guest_nice fields duplicate user/nice time; omit them.
    const aggregate = stat.split("\n", 1)[0].trim().split(/\s+/).slice(1, 9).map(Number).reduce((a, b) => a + b, 0);
    let vmTicks = 0;
    for (const tid of tids) {
      const line = await fs.readFile(`/proc/${tid}/stat`, "utf8");
      const fields = line.slice(line.lastIndexOf(")") + 2).trim().split(/\s+/);
      const user = Number(fields[11]);
      const system = Number(fields[12]);
      if (!Number.isFinite(user) || !Number.isFinite(system)) return null;
      vmTicks += user + system;
    }
    const result = previousVmCpu && aggregate > previousVmCpu.aggregate
      ? Math.max(0, Math.min(100, 100 * (vmTicks - previousVmCpu.vmTicks) / (aggregate - previousVmCpu.aggregate)))
      : null;
    previousVmCpu = { aggregate, vmTicks };
    return result;
  } catch { return null; }
}

async function getHostDisk() {
  try {
    const stats = await fs.statfs(path.dirname(path.resolve(DISK_IMAGE)));
    return { totalBytes: Number(stats.blocks) * Number(stats.bsize), freeBytes: Number(stats.bavail) * Number(stats.bsize) };
  } catch { return { totalBytes: null, freeBytes: null }; }
}

async function getVmStatus() {
  try {
    const [status, cpus, memory, blocks] = await Promise.all([
      qmpCommand(QMP_SOCKET, "query-status"),
      qmpCommand(QMP_SOCKET, "query-cpus-fast").catch(() => null),
      qmpCommand(QMP_SOCKET, "query-memory-size-summary").catch(() => null),
      qmpCommand(QMP_SOCKET, "query-block").catch(() => null),
    ]);
    const drive = Array.isArray(blocks) ? blocks.find(item => item.inserted?.image?.filename) : null;
    const image = drive?.inserted?.image;
    return {
      status: status?.status ?? "unknown",
      vcpus: Array.isArray(cpus) ? cpus.length : null,
      cpuPercent: await vmCpuPercent(cpus),
      ramBytes: Number.isFinite(memory?.["base-memory"]) ? memory["base-memory"] : null,
      disk: image ? { path: path.basename(image.filename), format: image.format ?? null, virtualBytes: image["virtual-size"] ?? null, actualBytes: image["actual-size"] ?? null } : null,
      error: null,
    };
  } catch (error) {
    return { status: "unavailable", vcpus: null, cpuPercent: null, ramBytes: null, disk: null, error: error instanceof Error ? error.message : "QMP unavailable" };
  }
}

const server = http.createServer(async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "no-referrer");
  res.setHeader("Content-Security-Policy", "default-src 'none'; script-src 'self'; style-src 'unsafe-inline'; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'");
  if (!isAuthenticated(req)) return unauthorized(res);
  if (req.method !== "GET") {
    res.writeHead(405, { Allow: "GET", "Content-Type": "text/plain; charset=utf-8" });
    return res.end("Read-only endpoint.\n");
  }
  if (req.url === "/manage" || req.url === "/manage/") {
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    return res.end(html);
  }
  if (req.url === "/manage/app.js") {
    res.writeHead(200, { "Content-Type": "text/javascript; charset=utf-8" });
    return res.end(clientJs);
  }
  if (req.url === "/manage/api/status") {
    const [vm, disk] = await Promise.all([getVmStatus(), getHostDisk()]);
    const total = os.totalmem();
    res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
    return res.end(JSON.stringify({
      timestamp: new Date().toISOString(),
      vm,
      host: { cpuPercent: hostCpuPercent(), ramTotalBytes: total, ramUsedBytes: total - os.freemem(), diskTotalBytes: disk.totalBytes, diskFreeBytes: disk.freeBytes },
    }));
  }
  res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
  res.end("Not found.\n");
});

server.headersTimeout = 5000;
server.requestTimeout = 5000;
server.keepAliveTimeout = 5000;
server.maxHeadersCount = 64;
server.listen(PORT, HOST, () => console.log(`NekoVM /manage listening on http://${HOST}:${PORT}/manage (loopback only)`));
server.on("error", error => { console.error("Management server failed:", error.message); process.exitCode = 1; });
