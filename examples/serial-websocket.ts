export type SerialStatus = "connecting" | "transport-open" | "retrying" | "closed" | "error";

export type SerialHandlers = {
  onStatus: (status: SerialStatus, detail?: string) => void;
  onOutput: (text: string) => void;
};

/**
 * Transport helper only. Verify the proxy's framing/protocol before using it.
 * It does not prove the guest booted or configured a ttyS0 getty.
 */
export class SerialWebSocket {
  private socket: WebSocket | null = null;
  private retryTimer: number | undefined;
  private retryMs = 1000;
  private disposed = false;
  private decoder = new TextDecoder();

  constructor(private readonly endpoint: string, private readonly handlers: SerialHandlers) {}

  connect(): void {
    this.disposed = false;
    if (this.retryTimer !== undefined) window.clearTimeout(this.retryTimer);
    this.retryTimer = undefined;
    if (this.socket && this.socket.readyState !== WebSocket.CLOSED) return;
    this.openSocket();
  }

  private openSocket(): void {
    let httpUrl: URL;
    try {
      httpUrl = new URL(this.endpoint, window.location.href);
    } catch {
      this.handlers.onStatus("error", "Serial URL is invalid.");
      return;
    }
    if (httpUrl.protocol !== "https:" && httpUrl.protocol !== "http:") {
      this.handlers.onStatus("error", "Serial URL must use HTTP or HTTPS.");
      return;
    }
    const wsUrl = new URL(httpUrl);
    wsUrl.protocol = httpUrl.protocol === "https:" ? "wss:" : "ws:";
    this.handlers.onStatus("connecting");
    let socket: WebSocket;
    try {
      socket = new WebSocket(wsUrl.toString());
    } catch {
      this.handlers.onStatus("error", "Could not create the serial WebSocket.");
      return;
    }
    this.socket = socket;
    socket.binaryType = "arraybuffer";

    socket.onopen = () => {
      if (this.socket !== socket) return;
      this.retryMs = 1000;
      this.handlers.onStatus("transport-open", "Transport is open; guest output is not yet confirmed.");
    };

    socket.onmessage = (event: MessageEvent<ArrayBuffer | Blob | string>) => {
      void this.decodeMessage(event.data, socket);
    };

    socket.onerror = () => {
      if (this.socket === socket) this.handlers.onStatus("error", "Serial WebSocket transport error.");
    };

    socket.onclose = () => {
      if (this.socket !== socket) return;
      this.socket = null;
      this.decoder = new TextDecoder();
      if (this.disposed) {
        this.handlers.onStatus("closed");
        return;
      }
      const delay = this.retryMs;
      this.handlers.onStatus("retrying", `Reconnecting in ${Math.round(delay / 1000)}s.`);
      this.retryTimer = window.setTimeout(() => this.openSocket(), delay);
      this.retryMs = Math.min(this.retryMs * 2, 15_000);
    };
  }

  private async decodeMessage(data: ArrayBuffer | Blob | string, socket: WebSocket): Promise<void> {
    if (this.socket !== socket) return;
    let bytes: Uint8Array;
    if (data instanceof ArrayBuffer) bytes = new Uint8Array(data);
    else if (data instanceof Blob) bytes = new Uint8Array(await data.arrayBuffer());
    else bytes = new TextEncoder().encode(data);
    if (this.socket !== socket) return;
    this.handlers.onOutput(this.decoder.decode(bytes, { stream: true }));
  }

  sendText(text: string): boolean {
    if (!this.socket || this.socket.readyState !== WebSocket.OPEN) return false;
    this.socket.send(new TextEncoder().encode(text));
    return true;
  }

  sendControlC(): boolean {
    if (!this.socket || this.socket.readyState !== WebSocket.OPEN) return false;
    this.socket.send(new Uint8Array([3]));
    return true;
  }

  reconnectNow(): void {
    this.disposed = true;
    if (this.retryTimer !== undefined) window.clearTimeout(this.retryTimer);
    this.retryTimer = undefined;
    const old = this.socket;
    this.socket = null;
    old?.close();
    this.decoder = new TextDecoder();
    this.disposed = false;
    this.retryMs = 1000;
    this.openSocket();
  }

  dispose(): void {
    this.disposed = true;
    if (this.retryTimer !== undefined) window.clearTimeout(this.retryTimer);
    this.retryTimer = undefined;
    const old = this.socket;
    this.socket = null;
    old?.close();
  }
}

// UI integration should append output as text, cap retained history, and keep
// “transport-open” distinct from “guest ttyS0 output observed”.
