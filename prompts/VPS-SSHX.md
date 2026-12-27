# Mẫu yêu cầu: VPS không SSH trực tiếp, thao tác qua SSHX

Dùng khi không thể SSH tới VPS theo cách thông thường nhưng người dùng có một phiên SSHX hợp lệ. **BẮT BUỘC dán toàn bộ khối prompt dưới đây cho AI**; chỉ gửi link repo là không đủ vì AI cần biết đây là VPS qua SSHX. Chỉ sửa dòng `TARGET_OS` và thay SSHX placeholder bằng link tạm thời. Nếu không gửi khối prompt này, AI phải hỏi lại và chưa được kết nối. Gửi cùng repo public `https://github.com/MinhNeko-Group/NekoVM-AI`.

```text
TARGET_OS = "Debian 12"

Bạn ơi, tôi có repo public này: https://github.com/MinhNeko-Group/NekoVM-AI
Tôi muốn tạo workspace NekoVM trên VPS ghi dưới đây với OS ghi trong TARGET_OS.

Hãy đọc README và toàn bộ prompt/code mẫu liên quan trước khi làm, làm theo prompts/BUILD-NEKOVM.md. Tôi dùng [Manus / Claude / Z.ai / AI khác]. Tự xác nhận bạn có browser/SSHX interaction và shell thật sự trong phiên. Một URL SSHX không có nghĩa bạn tự động có quyền mở hoặc thao tác nó; nếu công cụ không hỗ trợ, dừng và yêu cầu cách truy cập được hỗ trợ. Không nói đã kết nối khi chưa có bằng chứng.

VPS của tôi: <TÊN_HOẶC_IP_VPS_NẾU_BIẾT>
SSHX URL: <DÁN_LINK_SSHX_TẠM_THỜI_Ở_ĐÂY>

SSHX là thông tin truy cập nhạy cảm; chỉ dùng phiên người dùng đưa, không lưu/publish URL, không đưa vào command history, repo, screenshot, log hay báo cáo. Không dò quét mạng, không truy cập host khác. Xác nhận qua hostname/prompt/ứng dụng đang chạy rằng terminal đang ở đúng VPS, và chỉ làm trên host đó. Nếu không xác định được đích, dừng để hỏi.

Trước mọi sửa đổi, kiểm tra OS/architecture, CPU/RAM/disk/mount, quyền, QEMU version, /dev/kvm, process/ports/services và disk image hiện hữu. Không format, xóa, cài lại, ghi đè disk hoặc đổi firewall/SSH nếu chưa mô tả tác động và có sự đồng ý rõ ràng. Không mở VNC/serial/SSH ra public mặc định.

Dùng KVM nếu /dev/kvm có quyền truy cập và QEMU thật sự khởi chạy được bằng KVM; nếu không dùng TCG và báo rõ host/permission/QEMU blocker cùng hiệu năng dự kiến. Không dùng CPU flags làm bằng chứng duy nhất. Cấu hình mục tiêu theo repo: x86_64; 4 vCPU; RAM 4 GiB; raw NVMe `disk.img` logic 25 GiB; GPU virtio-vga; noVNC GPU ở trên; serial ttyS0 tương tác phía dưới. Cài OS/desktop/app từ nguồn chính thức phù hợp với TARGET_OS; mặc định KDE Plasma, Chromium (không Chrome), Kitty, fastfetch và không Firefox nếu khả thi.

Cấu hình serial thật trong guest (boot parameters và getty/service đúng OS); kiểm tra log lẫn input. WebSocket/TCP open không chứng minh guest serial ready. Nếu sửa website, giữ project hiện tại, title `NekoVM | TARGET_OS`, WinUI/Fluent, logo thật, endpoint không hardcode, trạng thái lỗi trung thực, reconnect cả noVNC/serial, npm scripts và responsive.

Chạy checks phù hợp theo prompts/BUILD-NEKOVM.md. Bảo vệ credentials, không echo password, không đưa secrets vào file/log. Báo kết quả theo lớp: SSHX/host đã xác minh, accelerator thực dùng, OS state, QEMU/port, noVNC, WebSocket, guest serial output/input, test/build, URL truy cập qua tunnel/preview, giới hạn và việc cần tôi làm. Nếu SSHX hết hạn, chưa đúng host, thiếu quyền, thiếu dung lượng hoặc cần hành động phá hủy, dừng và hỏi; không tự bịa hoặc tiếp tục sang host khác.
```
