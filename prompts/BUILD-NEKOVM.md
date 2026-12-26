# Prompt dựng NekoVM cho OS được chọn

> **Cách dùng:** Chỉ sửa duy nhất giá trị `TARGET_OS` trong khối cấu hình bên dưới. Mặc định đã điền `Debian 12`. Không cần thay tên OS ở các phần khác; hãy tự suy ra tên app, ISO, quy trình cài đặt, boot và package phù hợp từ giá trị đó.

```text
TARGET_OS = "Debian 12"
```

---

Hãy tiếp tục/dựng workspace VM có tên **NekoVM | {TARGET_OS}**. Dùng đúng OS và phiên bản trong `TARGET_OS`; tự tìm hiểu quy trình cài đặt và nguồn ISO chính thức phù hợp. Thay Arch Linux bằng OS được chọn, nhưng giữ thiết kế, cấu hình VM, thứ tự console và trải nghiệm dưới đây. Không dựng mockup giả: các nút và trạng thái phải gắn với luồng hoạt động thật.

## Cấu hình cố định

- Guest `x86_64`, QEMU TCG (không giả định host hỗ trợ KVM), 4 vCPU, RAM 4 GiB.
- Ổ `disk.img`, raw, 25 GiB, trình bày cho guest như NVMe.
- GPU `virtio-vga`; VNC/noVNC hiển thị màn hình GPU.
- UART serial `ttyS0`, đưa ra WebSocket để nhập/xem console.
- Trang có noVNC phía trên và serial console phía dưới.
- Giao diện WinUI/Fluent tiết chế, responsive, dùng logo mèo do người dùng cung cấp.
- Frontend chạy bằng `npm run dev`; giữ lại stack và code sẵn có khi có thể.
- Cài những ứng dụng bổ sung chỉ khi người dùng yêu cầu; không tự thêm Firefox hay phần mềm không được yêu cầu.

## Trước khi sửa

Kiểm tra thư mục dự án, git status, scripts/package manager, cổng đã dùng, tiến trình QEMU, disk image, ISO, endpoint và preview hiện tại. Không xóa hoặc ghi đè ổ VM hay file người dùng. Nếu VM đã có dữ liệu, giữ nguyên; trước thao tác phá hủy, format hoặc cài lại, phải dừng và hỏi. Nếu đang có VM/website hoạt động, ưu tiên sửa tại chỗ.

Xác định ISO/installer chính thức cho `TARGET_OS`, cách boot và yêu cầu tài nguyên của OS đó. Không tải ISO từ mirror không đáng tin, không khẳng định cài đặt hoàn tất nếu chưa kiểm chứng. Với 25 GiB, nếu cài đặt hoặc desktop được yêu cầu không vừa, báo rõ trước khi thay đổi disk. Lập kế hoạch partition/bootloader đúng với OS; giữ khả năng boot từ disk sau cài đặt và tháo ISO khi hoàn tất.

## Mẫu lệnh QEMU

Dùng đoạn dưới làm khung, điều chỉnh cú pháp theo phiên bản QEMU có sẵn và cách ISO của `TARGET_OS` boot. Không thay TCG bằng KVM. Giữ log lỗi và xác minh tiến trình/cổng sau khi chạy.

```bash
qemu-system-x86_64 \
  -name nekovm \
  -accel tcg,thread=multi \
  -cpu max \
  -smp 4 \
  -m 4G \
  -drive if=none,id=nvme0,format=raw,file=disk.img \
  -device nvme,drive=nvme0,serial=nekovm-disk \
  -device virtio-vga \
  -serial tcp:127.0.0.1:5555,server=on,wait=off \
  -vnc 127.0.0.1:0 \
  -cdrom "$INSTALL_ISO" \
  -boot order=d
```

Lệnh này là ví dụ cấu hình phần cứng, không phải cam kết rằng installer tự động dùng serial. Nếu cần boot/installer qua serial, thêm tùy chọn boot/kernel/console đúng với OS và xác minh bằng log thực tế. Sau cài đặt, cấu hình bootloader và dịch vụ console của guest để log lẫn input đi qua `ttyS0` (Linux thường cần kernel console tương ứng và getty trên serial; kiểm tra đúng tên thiết bị/cú pháp của bản phát hành). Có thể giữ noVNC làm màn hình đồ họa độc lập với serial.

## Mẫu suy ra endpoint từ host Preview

Không hardcode hostname, session ID hay domain hiện tại. Hãy hỗ trợ tham số `?novnc=` và `?serial=` làm override, rồi nếu host Preview có tiền tố cổng dạng `8328-...`, suy ra các cổng 6080/6081 trên cùng host:

```ts
const params = new URLSearchParams(window.location.search);
const match = window.location.hostname.match(/^\d+-(.+)$/);
const scheme = window.location.protocol;
const noVncDefault = match
  ? `${scheme}//6080-${match[1]}/novnc/vnc.html?autoconnect=true&resize=scale&path=websockify&reconnect=true`
  : null;
const serialDefault = match ? `${scheme}//6081-${match[1]}/serial.html` : null;
const noVncUrl = params.get("novnc") ?? noVncDefault;
const serialUrl = params.get("serial") ?? serialDefault;
```

Nếu không suy ra được endpoint và không có override, hiển thị hướng dẫn cấu hình thay vì nhúng `about:blank` hoặc thể hiện trạng thái kết nối giả. Nút **Reconnect** phải tải lại cả hai iframe. Xử lý lỗi mixed-content, URL không hợp lệ, timeout, iframe không tải được và sandbox/VM đã dừng một cách rõ ràng.

## Mẫu serial WebSocket

Serial page kết nối tới WebSocket cùng origin của serial endpoint. Dùng `textContent` khi hiển thị output, decoder UTF-8 dạng streaming, giới hạn buffer để tránh tăng RAM vô hạn, và tự kết nối lại với backoff có giới hạn. Phân biệt WebSocket mở với guest đã sẵn sàng: chỉ ghi “Connected” cho kết nối transport; nếu chưa thấy output thì báo rõ chưa nhận được dữ liệu guest.

```js
const output = document.querySelector("#out");
const status = document.querySelector("#state");
let socket;
let retryMs = 1000;
let decoder = new TextDecoder();

function connectSerial() {
  const wsScheme = location.protocol === "https:" ? "wss:" : "ws:";
  socket = new WebSocket(`${wsScheme}//${location.host}/`);
  socket.binaryType = "arraybuffer";
  socket.onopen = () => {
    retryMs = 1000;
    status.textContent = "Transport connected; waiting for guest output";
  };
  socket.onmessage = (event) => {
    const bytes = event.data instanceof ArrayBuffer
      ? new Uint8Array(event.data)
      : new TextEncoder().encode(String(event.data));
    output.textContent += decoder.decode(bytes, { stream: true });
    if (output.textContent.length > 100_000) {
      output.textContent = output.textContent.slice(-80_000);
    }
    output.scrollTop = output.scrollHeight;
  };
  socket.onclose = () => {
    status.textContent = `Disconnected; retrying in ${retryMs / 1000}s`;
    setTimeout(connectSerial, retryMs);
    retryMs = Math.min(retryMs * 2, 15_000);
    decoder = new TextDecoder();
  };
  socket.onerror = () => { status.textContent = "Serial transport error"; };
}
connectSerial();
```

Phần gửi input phải hoạt động như terminal thật hoặc được ghi rõ là ô nhập lệnh theo dòng. Không chặn Backspace sai cách, không gửi ký tự hai lần; xử lý Enter, Ctrl-C, paste và mobile input có chủ đích. Kiểm tra gói WebSocket/serial proxy đang dùng để xác nhận giao thức gửi byte phù hợp.

## UI và hoàn thiện

Đặt tiêu đề tab, header, route metadata và nhãn phù hợp theo `NekoVM | {TARGET_OS}`. Bố cục giữ noVNC trên, serial dưới; trên mobile vẫn nhìn thấy cả hai vùng, có thể cuộn. Dùng logo thật. Duy trì ngôn ngữ và phong cách UI đã có; không thêm dashboard giả, chart trang trí, nút không hoạt động hoặc số liệu trạng thái bịa đặt.

Kiểm tra các lỗi logic thường gặp: endpoint cũ khi đổi sandbox, reconnect chỉ reload một console, WebSocket tự rớt, guest chưa bật serial, thao tác phím sai, buffer tăng vô hạn, URL override sai, iframe bị chặn hoặc HTTP/HTTPS không khớp. Chỉ báo “VM/guest sẵn sàng” sau khi có bằng chứng kiểm tra phù hợp.

## Kiểm thử và báo cáo

Chạy typecheck, unit test, build và `npm run dev`; kiểm tra trang, route, logo, endpoints, bố cục desktop/mobile. Thực hiện kiểm tra tương tác serial nếu môi trường cho phép. Ghi rõ phần nào đã xác minh thật và phần nào mới chỉ kiểm tra HTTP/transport. Không publish công khai nếu chưa được yêu cầu. Kết thúc bằng link Preview, trạng thái cài OS, cấu hình VM thực tế, kết quả kiểm tra và giới hạn do sandbox/host gây ra.
