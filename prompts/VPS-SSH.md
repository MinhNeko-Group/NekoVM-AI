# Mẫu yêu cầu: VPS truy cập được bằng SSH

BẮT BUỘC: Sao chép và dán toàn bộ khối prompt này vào yêu cầu gửi AI, không chỉ gửi link repo. Prompt môi trường này cho AI biết phải vào VPS nào, bằng đường nào và chọn KVM/TCG ra sao. Chỉ sửa dòng `TARGET_OS` và các placeholder cần thiết; nếu khối này không được gửi, AI phải hỏi lại và chưa được thao tác. Gửi kèm link repo public: `https://github.com/MinhNeko-Group/NekoVM-AI`.

```text
TARGET_OS = "Debian 12"

Bạn ơi, tôi có repo public này: https://github.com/MinhNeko-Group/NekoVM-AI
Tôi muốn tạo workspace NekoVM trên VPS của tôi với OS ghi trong TARGET_OS.

Hãy đọc README và toàn bộ prompt/code mẫu liên quan trong repo trước. Làm theo prompts/BUILD-NEKOVM.md, đây là đặc tả chung và quy trình kiểm tra bắt buộc. Tôi đang dùng [Manus / Claude / Z.ai / AI khác]. Tự kiểm tra công cụ bạn thực sự có trong phiên: terminal, SSH, browser và khả năng xem repo. Không giả định AI/platform có thể SSH chỉ vì tôi đưa địa chỉ. Nếu bạn không có SSH/terminal hoặc không thể đọc repo, hãy dừng, nói cụ thể giới hạn và xin một cách truy cập được hỗ trợ; không bịa trạng thái.

VPS đích (chỉ máy này):
Host/IP: <VPS_HOST>
SSH port: <SSH_PORT>
User: <SSH_USER>
Authentication: tôi sẽ cung cấp private key/credential qua cơ chế bí mật hoặc nhập tương tác an toàn; đừng yêu cầu tôi đưa password vào file, repo hoặc lịch sử lệnh.

Trước tiên xác nhận đúng hostname/host, tài khoản và quyền truy cập. Khảo sát OS, kiến trúc, CPU, RAM, dung lượng trống, mount, QEMU version/build, /dev/kvm và các dịch vụ/VM/disk đang có. Không dò/quét máy khác. Không chạy lệnh phá hủy, format, cài lại, xóa disk image, đổi firewall/SSH hoặc mở port public nếu chưa nêu tác động và có sự đồng ý rõ ràng.

Mục tiêu mặc định theo repo: guest x86_64; 4 vCPU; 4 GiB RAM; `disk.img` raw 25 GiB trình bày qua NVMe; GPU virtio-vga; QEMU VNC/noVNC; serial UART `ttyS0`; noVNC ở trên và serial console tương tác ở dưới. Dùng KDE Plasma, Chromium (không Google Chrome), Kitty và fastfetch nếu tương thích với TARGET_OS; không cài Firefox. Kiểm tra nguồn ISO/package chính thức và dung lượng trước khi cài. Nếu 4 GiB RAM/25 GiB disk không đủ hoặc app không tồn tại trong repo OS, báo cụ thể và hỏi trước khi đổi cấu hình.

Acceleration: kiểm tra khả năng truy cập `/dev/kvm`, QEMU có KVM và khởi chạy thực sự được với KVM. Nếu có, ưu tiên KVM; nếu không, dùng TCG và ghi rõ lý do/hiệu năng. Không báo KVM chỉ dựa trên CPU flags.

Tôn trọng dữ liệu hiện hữu. Nếu `disk.img` đã tồn tại, kiểm tra xem có dữ liệu hoặc VM đang dùng không; không ghi đè. Nếu cần tạo disk mới, tạo trong thư mục an toàn, kiểm tra còn ít nhất đủ dung lượng và không thay đổi device host. Cấu hình guest để serial log/input thật sự hoạt động; không coi TCP/WebSocket mở là bằng chứng guest đã sẵn sàng. Bind console vào localhost và dùng tunnel/port-forward.

Nếu có web UI hiện hữu, sửa tại chỗ thay vì dựng lại: title `NekoVM | TARGET_OS`, WinUI/Fluent gọn, logo thật, noVNC trên, serial dưới, responsive. Tránh hardcode hostname/session, báo lỗi khi endpoint sai, reconnect cả hai, không hiện connected giả. Chạy kiểm tra theo prompt nền, bao gồm build/typecheck/test có sẵn và xác minh các lớp: app, QEMU, VNC, WebSocket, guest boot, serial output/input.

Báo kết quả theo từng bước: (1) VPS/OS đã xác minh, (2) thay đổi và file/disk nào được chạm, (3) accelerator thực dùng, (4) trạng thái OS/desktop, (5) serial/noVNC đã kiểm tra tới đâu, (6) lệnh/test và kết quả, (7) URL truy cập an toàn, (8) giới hạn/việc cần tôi xác nhận. Không dán secrets vào báo cáo và không kết luận hoàn tất khi chưa có kiểm chứng.
```
