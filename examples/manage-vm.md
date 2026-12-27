# Node.js VM status manager (`/manage`)

`manage-vm.mjs` dùng Node.js built-ins, không cần npm package. Đây là **dashboard read-only**: không có thao tác start/stop/reset, shell, hay ghi disk. Trang `/manage` lấy trạng thái từ QEMU QMP bằng allowlist lệnh chỉ đọc; API JSON là `/manage/api/status`.

## Số liệu được hiển thị

- Trạng thái VM và số vCPU được QMP báo.
- CPU share của tiến trình VM trên tổng năng lực CPU host, lấy bằng delta thread ticks của các vCPU `thread-id` QMP so với `/proc/stat`; cần Linux và tối thiểu hai lần lấy mẫu. Đây là phần trăm năng lực tổng host, không phải phần trăm một core; lần đầu/không có thread IDs thì unavailable.
- RAM cấu hình/được cấp cho VM (không phải mức RAM guest đang sử dụng).
- Tên basename của disk image và virtual size do QMP báo nếu phiên bản QEMU hỗ trợ.
- CPU usage, RAM used/total và dung lượng filesystem free/total của **host**. Đây không phải RAM/disk usage bên trong guest; không có guest agent thì không suy ra các số liệu đó.
- Giá trị QMP không hỗ trợ hoặc VM offline được hiển thị là unavailable, không thay bằng số liệu host. Trạng thái QMP không chứng minh desktop/login guest đã sẵn sàng.

## Kết nối QMP an toàn

QMP có thể điều khiển toàn bộ VM. Chỉ cho phép QEMU và tiến trình quản lý tin cậy truy cập Unix socket. Tạo một thư mục riêng do tài khoản dịch vụ sở hữu, quyền `0700`; cấu hình umask `0077` để socket không bị đọc/ghi bởi user khác. Ví dụ tham số QEMU cần gắn vào command hiện hữu:

```text
-qmp unix:/run/nekovm/qmp.sock,server=on,wait=off
```

Đường dẫn trên chỉ dùng nếu `/run/nekovm` đã tồn tại với owner/quyền đúng. Xác minh mode thực tế của socket sau khi QEMU khởi chạy. Không bật QMP qua TCP, không đặt socket trong `/tmp` hoặc thư mục dùng chung/world-writable. Node service nên chạy bằng tài khoản được quyền truy cập socket đó, và không cấp quyền QMP cho frontend/browser.

## Chạy service

Đặt `MANAGE_PASSWORD` thành secret ngẫu nhiên dài ít nhất 20 ký tự qua secret manager hoặc environment file được bảo vệ; không truyền literal trong command line/chat, không commit hoặc log secret. Có thể đặt `MANAGE_USER`, `MANAGE_PORT`, `QMP_SOCKET`, `DISK_IMAGE`; `MANAGE_HOST` chỉ được phép `127.0.0.1` hoặc `::1`.

```bash
node examples/manage-vm.mjs
```

Mở `http://127.0.0.1:8088/manage` trực tiếp trên host hoặc qua SSH port-forward/reverse proxy có TLS. HTTP Basic Auth được dùng trên loopback; không đưa cổng này trực tiếp ra Internet. Nếu truy cập qua reverse proxy, proxy phải giữ authentication và không ghi Authorization header vào logs. Không đặt token/credential trong query string.

## Kiểm tra cần làm khi tích hợp

1. Thiếu auth và mật khẩu sai phải nhận `401`; POST/PUT/DELETE phải nhận `405`.
2. `ss -ltnp` xác nhận server chỉ listen trên loopback; kiểm tra socket QMP owner/mode và parent directory.
3. Thử khi QEMU tắt, khi một lệnh QMP không hỗ trợ và khi disk image thiếu; lỗi phải được báo rõ, không làm service crash.
4. Xác nhận RAM là dung lượng cấu hình VM; CPU share VM được tính riêng với CPU utilization host; RAM usage và filesystem capacity là host metrics; disk virtual size không phải filesystem free space.
5. API không được nhận hay chuyển tiếp tên lệnh QMP tùy ý. Giữ CSP, `no-store`, cùng-origin và render text bằng `textContent`.
