# Mẫu yêu cầu: GitHub Codespaces truy cập qua SSHX

BẮT BUỘC dán toàn bộ prompt môi trường bên dưới vào yêu cầu AI; chỉ gửi repo hoặc prompt nền sẽ không cho AI biết cần làm trên Codespaces và KVM là bắt buộc. Chỉ sửa dòng `TARGET_OS` và thay SSHX placeholder bằng link tạm thời của chính phiên Codespaces. Không commit link SSHX. Nếu thiếu prompt này, AI phải hỏi lại và chưa được thao tác. Gửi kèm repo public `https://github.com/MinhNeko-Group/NekoVM-AI`.

```text
TARGET_OS = "Debian 12"

Bạn ơi, tôi có repo public này: https://github.com/MinhNeko-Group/NekoVM-AI
Tôi muốn tạo workspace NekoVM trong Codespaces hiện tại với OS ghi trong TARGET_OS.

Hãy đọc README và toàn bộ prompt/code mẫu liên quan trước khi thao tác. Tuân thủ prompts/BUILD-NEKOVM.md. Tôi đang dùng [Manus / Claude / Z.ai / AI khác]; trước khi làm, hãy tự xác nhận phiên này thật sự có quyền đọc repo, mở terminal và thao tác được với SSHX. Không giả định rằng AI nào cũng có browser control, SSH client hoặc quyền điều khiển Codespaces. Nếu không truy cập được, dừng và nêu đúng công cụ/quyền còn thiếu; đừng giả vờ đã kết nối.

Đích: Codespaces của tôi, truy cập thông qua SSHX.
SSHX URL: <DÁN_LINK_SSHX_TẠM_THỜI_Ở_ĐÂY>

Link SSHX có thể cấp quyền điều khiển shell; chỉ dùng cho Codespaces do tôi chỉ định và trong phiên hiện tại. Không ghi link, session token, password, private key hay cookie vào repo, command history, log, ảnh chụp hoặc trả lời. Không paste link vào dịch vụ thứ ba. Nếu cần tôi thao tác thủ công/trình duyệt, yêu cầu tôi takeover qua giao diện bảo mật được nền tảng hỗ trợ; không xin credential qua chat thường.

Xác nhận session thuộc đúng Codespaces, workspace và account; kiểm tra hostname/OS/architecture, CPU, RAM, disk, quyền, version QEMU, /dev/kvm, ports, services và dữ liệu đã có. Không format, xoá, cài lại hay ghi đè dữ liệu hiện hữu. Không mở port public, không sửa firewall/SSH ngoài phạm vi.

Ở môi trường Codespaces, yêu cầu accelerator là KVM bắt buộc. Phải xác minh `/dev/kvm` tồn tại/có quyền, QEMU build có KVM, và một lần khởi chạy thử QEMU thực sự dùng KVM. Chỉ kiểm tra CPU feature hay file `/dev/kvm` là chưa đủ. Nếu bất kỳ kiểm tra nào thất bại, dừng phần chạy VM, báo blocker và cách người dùng cần khắc phục; không tự fallback TCG.

Dựng theo repo: guest x86_64; 4 vCPU; 4 GiB RAM; raw NVMe `disk.img` 25 GiB; virtio-vga; VNC/noVNC; UART ttyS0 qua WebSocket; noVNC trên, serial console dưới. Cài OS/desktop/app theo repo và TARGET_OS; mặc định KDE Plasma, Chromium (không Chrome), Kitty, fastfetch, không Firefox nếu tương thích. Cấu hình guest kernel/bootloader/getty để serial output lẫn input hoạt động. Không giả định installer có serial UI.

Nếu repo có frontend, giữ code hiện tại, chạy bằng npm script có sẵn (ưu tiên `npm run dev`), kiểm tra port forwarding của Codespaces và không hardcode preview hostname. Reconnect phải reload noVNC lẫn serial. Hiển thị rõ lỗi endpoint/iframe/WebSocket; không báo VM/guest ready chỉ vì web server hoặc WebSocket transport mở.

Kiểm tra theo prompt nền: git diff, secret scan, Bash syntax, typecheck/tests/build hiện có, web route/logo, QEMU args/actual accelerator, noVNC, WebSocket, guest boot và serial log/input nếu có thể. Không chạy lệnh phá hủy để kiểm tra.

Kết thúc bằng báo cáo: đúng Codespaces/session nào đã xác minh (không lộ token), trạng thái KVM và bằng chứng, OS/VM state, tests, phần serial/noVNC đã thực sự kiểm tra, link Preview an toàn, blockers. Nếu hết phiên SSHX, thiếu KVM hoặc không có tool phù hợp, dừng và xin người dùng hỗ trợ, không tuyên bố xong.
```
