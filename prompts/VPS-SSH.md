# Prompt: dựng NekoVM trên VPS qua SSH

```text
Bạn ơi, tôi có repo public này: https://github.com/MinhNeko-Group/NekoVM-AI
Tôi muốn OS là: Debian 12

Hãy đọc tất cả file hướng dẫn/code mẫu có liên quan trong repo trước khi làm. Bỏ qua file nhị phân, thư mục phụ thuộc/cache và không in hoặc thu thập secrets. Nếu tôi đổi OS, chỉ sửa dòng OS ở trên; hãy tự điều chỉnh ISO, quy trình cài và boot theo OS đó.

Hãy làm trên VPS của tôi qua SSH:
Host/IP: <VPS_HOST>
Port: <SSH_PORT>
User: <SSH_USER>
Passphrase/password: tôi sẽ cung cấp qua kênh bí mật/nhập tương tác, không lưu vào repo hay command history.

Trước khi thay đổi, kiểm tra OS/CPU/RAM/disk, quyền truy cập, trạng thái dịch vụ, file hiện hữu và dung lượng trống. Không format hay xóa dữ liệu hoặc cài lại VM đang có mà chưa hỏi. Dùng KVM nếu /dev/kvm hoạt động và QEMU hỗ trợ; nếu không, dùng TCG và báo rõ. Không giả định KVM chỉ vì CPU hỗ trợ VT-x/AMD-V.

Dựng/chạy NekoVM theo repo: x86_64, 4 vCPU, 4 GiB guest RAM, disk.img raw NVMe 25 GiB, virtio-vga, QEMU, noVNC trên và serial ttyS0 console dưới. Cấu hình OS để serial hoạt động thật. Chạy và kiểm tra dịch vụ, web, noVNC và serial; sửa lỗi hợp lý, không giả lập trạng thái thành công. Không mở port public nếu chưa cấu hình bảo vệ.

Kết thúc bằng kết quả và cách truy cập. Nêu rõ accelerator thực dùng là KVM hay TCG, tình trạng cài OS, tests đã chạy, địa chỉ Preview/URL và giới hạn còn lại. Không nói đã hoàn tất nếu chưa xác minh.
```
