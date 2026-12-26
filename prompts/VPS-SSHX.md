# Prompt: dựng NekoVM trên VPS qua SSHX (không có SSH trực tiếp)

```text
Bạn ơi, tôi có repo public này: https://github.com/MinhNeko-Group/NekoVM-AI
Tôi muốn OS là: Debian 12

Hãy đọc tất cả file hướng dẫn/code mẫu có liên quan trong repo trước khi làm. Bỏ qua file nhị phân, thư mục phụ thuộc/cache và không in secrets. Nếu tôi đổi OS, chỉ sửa dòng OS ở trên; hãy tự điều chỉnh ISO, cài đặt và boot.

VPS không cho tôi SSH trực tiếp. Hãy thao tác qua phiên SSHX tôi cung cấp:
SSHX URL: <SSHX_URL_DO_TOI_CUNG_CAP>

Coi SSHX URL như mật khẩu dùng một lần: không ghi ra file, command history, commit hay câu trả lời công khai. Xác nhận phiên SSHX đang trỏ đúng VPS và đang được chủ VPS cho phép. Không dò quét hay truy cập máy khác. Kiểm tra trạng thái hiện tại trước khi thay đổi; không format/xóa disk hoặc cài lại hệ điều hành hiện có nếu chưa hỏi.

Dùng KVM nếu /dev/kvm và QEMU hoạt động; nếu không thì chạy TCG, xác minh mode đã dùng và nói rõ TCG có thể chậm. Không báo dùng KVM khi chưa xác minh.

Dựng/chạy NekoVM theo repo: guest x86_64, 4 vCPU, 4 GiB RAM, disk.img raw NVMe 25 GiB, virtio-vga, noVNC phía trên và serial ttyS0 phía dưới. Đảm bảo OS guest cấu hình serial console thật sự. Giữ các dịch vụ chỉ bind localhost/tunnel trừ khi tôi yêu cầu mở ra ngoài và có biện pháp bảo vệ.

Chạy kiểm tra build, app, QEMU, noVNC và serial. Kết thúc bằng accelerator thực dùng, tiến độ cài OS, URL truy cập an toàn, tests đã chạy, giới hạn còn lại. Nếu SSHX hết hạn hoặc không đủ quyền, dừng và nêu việc cần tôi làm; không bịa trạng thái thành công.
```
