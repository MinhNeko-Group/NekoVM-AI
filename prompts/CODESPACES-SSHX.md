# Prompt: dựng NekoVM trong Codespaces qua SSHX

```text
Bạn ơi, tôi có repo public này: https://github.com/MinhNeko-Group/NekoVM-AI
Tôi muốn OS là: Debian 12

Hãy đọc tất cả file hướng dẫn/code mẫu có liên quan trong repo trước khi làm. Bỏ qua file nhị phân, thư mục phụ thuộc/cache và không in secrets. Nếu tôi đổi OS, chỉ sửa dòng OS ở trên; hãy tự chọn ISO, cài đặt và boot phù hợp.

Môi trường cần thao tác là Codespaces hiện tại qua SSHX:
SSHX URL: <SSHX_URL_DO_TOI_CUNG_CAP>

Dùng link SSHX như một thông tin truy cập nhạy cảm; không đưa URL thật vào repo, log, commit hoặc báo cáo công khai. Trước tiên xác nhận Codespaces, quyền truy cập và trạng thái workspace. Đọc hướng dẫn repo, kiểm tra CPU/RAM/disk và xác thực KVM bằng /dev/kvm cùng khả năng chạy thử QEMU.

Yêu cầu ở môi trường này là KVM. Chạy QEMU bằng KVM và xác minh QEMU thực sự dùng KVM. Nếu /dev/kvm không có/không truy cập được hoặc QEMU không hỗ trợ KVM, dừng triển khai VM và báo rõ blocker; không tự chuyển sang TCG.

Dựng/chạy NekoVM theo repo: guest x86_64, 4 vCPU, 4 GiB RAM, disk.img raw NVMe 25 GiB, virtio-vga, noVNC ở trên và serial ttyS0 console ở dưới. Cấu hình serial trong guest để có output và input thực tế. Không format hay ghi đè dữ liệu hiện hữu nếu chưa được tôi chấp thuận.

Chạy tests/build, start ứng dụng trong Codespaces, kiểm tra port forwarding, noVNC và serial. Kết thúc với trạng thái KVM, OS, các kiểm tra thực sự đã chạy, URL Preview và mọi giới hạn. Nếu bị chặn bởi KVM hoặc SSHX, giải thích thay vì báo thành công giả.
```
