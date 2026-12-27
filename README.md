# NekoVM-AI

Repo công khai chứa tài liệu, prompt triển khai và code mẫu để xây dựng workspace NekoVM trên VPS, GitHub Codespaces hoặc sandbox của AI.

## Bắt đầu

Mở [`prompts/USER-PROMPTS.md`](prompts/USER-PROMPTS.md) để chọn và sao chép một trong bốn prompt:

1. VPS truy cập trực tiếp bằng SSH.
2. GitHub Codespaces qua SSHX (KVM bắt buộc).
3. VPS không SSH trực tiếp, truy cập qua SSHX.
4. Chạy trực tiếp trên sandbox hiện tại của AI.

Chỉ dùng một prompt phù hợp với môi trường đích. Sửa `TARGET_OS` và các placeholder cần thiết trước khi gửi. Không đưa private key, mật khẩu, token, cookie hoặc SSHX URL thật vào repo, commit, shell history hay chat thông thường.

## Hướng dẫn kỹ thuật

Hãy đọc [`prompts/BUILD-NEKOVM.md`](prompts/BUILD-NEKOVM.md) và [`prompts/AI-PLATFORMS.md`](prompts/AI-PLATFORMS.md), cùng các ví dụ liên quan trong [`examples/`](examples/). Các ví dụ bao gồm kiểm tra host/KVM, tạo và chạy disk/QEMU, npm, console serial/WebSocket, và dashboard quản lý VM read-only tại `/manage`.

RAM trên `/manage` là RAM **cấu hình** của VM, không phải mức RAM guest đang sử dụng; CPU share VM, số liệu host và dung lượng disk được phân biệt theo hướng dẫn mẫu. Dashboard chỉ chạy khi được AI triển khai/tích hợp vào môi trường đích; repo không tự deploy nó lên VPS.

## Yêu cầu chung

Guest x86_64; 4 vCPU; 4 GiB RAM; `disk.img` raw 25 GiB qua NVMe; GPU virtio-vga; noVNC phía trên và serial `ttyS0` phía dưới. Mục tiêu phần mềm mặc định: KDE Plasma, Chromium, Kitty và fastfetch; không cài Firefox nếu OS/version hỗ trợ. Dùng KVM khi kiểm chứng chạy được; chỉ fallback TCG theo prompt môi trường.

Tất cả tài liệu và code mẫu trong repo được cung cấp để AI đọc. AI phải kiểm tra công cụ/quyền truy cập thực có, bảo toàn dữ liệu hiện hữu, không đưa secrets vào báo cáo và không tuyên bố đã chạy/kiểm thử nếu chưa có bằng chứng.
