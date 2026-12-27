export type ConsoleEndpoints = {
  noVnc: string | null;
  serial: string | null;
  errors: string[];
};

type LocationLike = Pick<Location, "hostname" | "protocol" | "href">;

function safeHttpUrl(raw: string | null, page: LocationLike): string | null {
  if (!raw) return null;
  try {
    const url = new URL(raw, page.href);
    if (url.protocol !== "https:" && url.protocol !== "http:") return null;
    if (page.protocol === "https:" && url.protocol !== "https:") return null;
    return url.toString();
  } catch {
    return null;
  }
}

/**
 * Example for port-prefixed preview hosts such as 8328-project-id.example.
 * Pass explicit overrides in the page query when the provider uses another routing scheme.
 */
export function resolveConsoleEndpoints(
  page: LocationLike,
  search: string,
): ConsoleEndpoints {
  const params = new URLSearchParams(search);
  const match = page.hostname.match(/^\d+-(.+)$/);
  const inferredHost = match?.[1] ?? null;
  const scheme = page.protocol;
  const defaultNoVnc = inferredHost
    ? `${scheme}//6080-${inferredHost}/novnc/vnc.html?autoconnect=true&resize=scale&path=websockify&reconnect=true`
    : null;
  const defaultSerial = inferredHost
    ? `${scheme}//6081-${inferredHost}/serial.html`
    : null;

  const rawNoVnc = params.get("novnc") ?? defaultNoVnc;
  const rawSerial = params.get("serial") ?? defaultSerial;
  const noVnc = safeHttpUrl(rawNoVnc, page);
  const serial = safeHttpUrl(rawSerial, page);
  const errors: string[] = [];

  if (!noVnc) errors.push("noVNC endpoint is missing or invalid; pass ?novnc=https://…");
  if (!serial) errors.push("serial endpoint is missing or invalid; pass ?serial=https://…");
  return { noVnc, serial, errors };
}

// Example in a browser page:
// const endpoints = resolveConsoleEndpoints(window.location, window.location.search);
// Render iframe only when endpoints.noVnc / endpoints.serial is non-null.
// A cross-origin iframe load event is not proof that VNC/serial connected to the guest.
