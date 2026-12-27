# NekoVM-AI

Prompt và code mẫu dùng lại để yêu cầu Manus, Claude, Z.ai hoặc AI agent khác dựng/chạy workspace QEMU trên máy do bạn kiểm soát. Repo public: <https://github.com/MinhNeko-Group/NekoVM-AI>.

## Dùng nhanh

1. Chọn **bắt buộc đúng một** prompt môi trường: VPS qua SSH, Codespaces qua SSHX, hoặc VPS qua SSHX. AI cần prompt này để biết nơi nào được thao tác và dùng accelerator nào.
2. Trong file prompt đó, sửa duy nhất dòng `TARGET_OS = "Debian 12"` thành OS/version mong muốn.
3. Điền host/port/user hoặc SSHX URL vào placeholder chỉ ở phiên làm việc riêng; không commit các giá trị thật.
4. **Dán toàn văn prompt môi trường đã chọn vào cùng yêu cầu gửi AI**, đồng thời đưa link repo. Chỉ gửi link repo hoặc chỉ gửi prompt nền là chưa đủ; nếu thiếu prompt môi trường, AI phải hỏi lại và chưa được thực thi.
5. Yêu cầu AI đọc `prompts/AI-PLATFORMS.md`, prompt môi trường, `prompts/BUILD-NEKOVM.md` và code mẫu có liên quan trước khi hành động.
6. Chỉ yêu cầu thực thi remote nếu AI session thực sự có SSH/terminal/browser phù hợp. Nếu không có, AI phải báo rõ và chỉ chuẩn bị hướng dẫn/lệnh; không được giả vờ đã kết nối.

## Prompt

- [`prompts/VPS-SSH.md`](prompts/VPS-SSH.md) — VPS qua SSH; KVM nếu hoạt động, nếu không TCG.
- [`prompts/CODESPACES-SSHX.md`](prompts/CODESPACES-SSHX.md) — Codespaces qua SSHX; KVM bắt buộc, dừng nếu không hỗ trợ.
- [`prompts/VPS-SSHX.md`](prompts/VPS-SSHX.md) — VPS không SSH trực tiếp; vào qua SSHX, KVM nếu được hỗ trợ, nếu không TCG.
- [`prompts/BUILD-NEKOVM.md`](prompts/BUILD-NEKOVM.md) — đặc tả kỹ thuật, an toàn, UI, VM, console và danh sách nghiệm thu chung.
- [`prompts/AI-PLATFORMS.md`](prompts/AI-PLATFORMS.md) — cách dùng provider-agnostic với Manus, Claude, Z.ai và AI agent khác; khả năng phụ thuộc tool được cấp trong phiên.
- [`examples/run-qemu.sh`](examples/run-qemu.sh) — code mẫu chạy QEMU với chọn accelerator; cần xem lại phù hợp host/OS trước khi chạy.

## Mặc định VM

Guest x86_64; 4 vCPU; 4 GiB RAM; `disk.img` raw 25 GiB trình bày qua NVMe; virtio-vga; QEMU VNC/noVNC; serial `ttyS0` đưa qua WebSocket. UI đặt noVNC phía trên, serial console phía dưới. Accelerator theo prompt môi trường: KVM nếu xác minh được, hoặc TCG nếu được phép. Mặc định guest desktop/apps là KDE Plasma, Chromium (không Google Chrome), Kitty, fastfetch; không Firefox, nếu OS được chọn hỗ trợ trong giới hạn tài nguyên.

## Bảo mật và dữ liệu

Mọi địa chỉ/password trong ví dụ đều là placeholder. Không lưu password, SSH private key, token, cookie hoặc live SSHX URL trong repo, shell history hay log. Coi SSHX là thông tin cấp quyền điều khiển máy. Bind VNC/serial về localhost, chỉ tạo tunnel/port-forward; không mở port public mặc định. AI phải kiểm tra dữ liệu hiện hữu trước, không format/xóa/ghi đè disk hoặc cài lại OS khi chưa có xác nhận rõ ràng.

## Kết quả có thể kiểm chứng

Prompt yêu cầu báo riêng trạng thái truy cập host, QEMU/accelerator, guest boot, noVNC, WebSocket, serial output/input và build/tests. HTTP 200 hoặc WebSocket open không đồng nghĩa guest OS hoạt động. Nếu AI không có tool remote, nó phải nói rõ và chuyển sang hướng dẫn user-run an toàn.
