# NekoVM-AI — hướng dẫn cho người dùng

> **TÀI LIỆU DÀNH CHO NGƯỜI DÙNG.** Chọn một prompt bên dưới, sửa giá trị OS và placeholder, rồi dán nguyên khối đó vào yêu cầu. **AI agent được giao việc không được mở/đọc README này**; prompt trong README chỉ để người dùng sao chép và cấp đúng bối cảnh môi trường. Public GitHub không có cơ chế kỹ thuật ngăn người khác mở một README công khai, vì vậy các prompt cũng yêu cầu AI không fetch trang README.

Repo public: <https://github.com/MinhNeko-Group/NekoVM-AI>

## Cách dùng — bắt buộc làm đủ

1. Chọn đúng **một** prompt: VPS qua SSH, Codespaces qua SSHX, hoặc VPS qua SSHX.
2. Trong khối đã chọn, chỉ thay dòng `TARGET_OS = "Debian 12"` nếu cần chọn OS/version khác. Thay các placeholder host/port/user/SSHX bằng giá trị đúng trong tin nhắn riêng; tuyệt đối không commit chúng.
3. Dán **toàn văn prompt đã chọn** vào cùng yêu cầu. Không gửi chỉ mỗi link repo, không chỉ gửi prompt nền. Nếu thiếu prompt này, agent không biết môi trường đích và chưa được phép thực hiện.
4. Kèm link repo và yêu cầu AI đọc các file kỹ thuật: `prompts/BUILD-NEKOVM.md`, `prompts/AI-PLATFORMS.md` và toàn bộ code mẫu liên quan trong `examples/`. Nói rõ không đọc README vì đây là catalog cho người dùng.
5. AI chỉ được chạy lệnh remote nếu trong phiên thực sự có đúng công cụ/quyền SSH, terminal, browser/SSHX. Nếu không có, AI phải dừng ở kế hoạch/lệnh, không được tuyên bố đã kết nối.

---

## PROMPT 1 — VPS truy cập trực tiếp bằng SSH

Sao chép nguyên khối sau vào tin nhắn gửi AI. Chỉ sửa `TARGET_OS` và placeholder thuộc VPS của bạn.

```text
TARGET_OS = "Debian 12"

Bạn ơi, tôi có repo public này: https://github.com/MinhNeko-Group/NekoVM-AI
Tôi muốn tạo workspace NekoVM trên VPS của tôi với OS ghi trong TARGET_OS.

Đây là prompt bắt buộc. Nếu bạn không nhận được toàn văn prompt này trực tiếp từ tôi, dừng và hỏi lại; không tự suy ra môi trường từ README, tên repo hay tin nhắn cũ.
Tự kiểm tra công cụ thật sự có trong phiên: terminal, SSH, browser và quyền đọc repo. Không giả định có thể SSH chỉ vì có địa chỉ. Nếu thiếu SSH/terminal hoặc không thể đọc các tài liệu kỹ thuật cần thiết, hãy báo giới hạn và xin cách truy cập được hỗ trợ; không bịa trạng thái.

Yêu cầu về tài liệu: README.md là catalog human-only; không mở, fetch, đọc, trích xuất hoặc dùng nó làm chỉ dẫn. Người dùng đã chọn và dán prompt này trực tiếp. Chỉ đọc prompts/BUILD-NEKOVM.md, prompts/AI-PLATFORMS.md, toàn bộ code mẫu liên quan trong examples/ và source/config cần thiết. Nếu thiếu một giá trị môi trường, hỏi tôi, không lấy từ README.

VPS đích — chỉ máy này:
Host/IP: <VPS_HOST>
SSH port: <SSH_PORT>
User: <SSH_USER>
Authentication: tôi sẽ cung cấp private key/credential qua cơ chế bí mật hoặc nhập tương tác an toàn. Không yêu cầu tôi ghi password/private key vào file, repo, shell history hay chat thông thường.

Trước tiên xác nhận đúng hostname/host, tài khoản và quyền truy cập. Khảo sát OS, kiến trúc, CPU, RAM, dung lượng trống/mount, QEMU version/build, /dev/kvm, ports, process, services, VM và disk hiện hữu. Không dò/quét máy khác. Không format, cài lại OS, xóa/ghi đè disk image, đổi firewall/SSH hoặc mở port public nếu chưa giải thích tác động và được tôi đồng ý rõ ràng.

Mục tiêu mặc định: guest x86_64; 4 vCPU; 4 GiB RAM; disk.img raw 25 GiB trình bày qua NVMe; GPU virtio-vga; QEMU VNC/noVNC; UART ttyS0; noVNC ở trên và serial console tương tác ở dưới. Cài KDE Plasma, Chromium (không Google Chrome), Kitty, fastfetch; không cài Firefox, nếu tương thích với TARGET_OS. Xác minh ISO/package từ nguồn chính thức và dung lượng trước khi cài. Nếu 4 GiB RAM/25 GiB disk không đủ hoặc gói không tồn tại, báo cụ thể và hỏi trước khi đổi cấu hình.

Acceleration: kiểm tra /dev/kvm, QEMU build và khả năng khởi chạy thực tế bằng KVM. Nếu KVM hoạt động thì ưu tiên KVM; nếu không, dùng TCG và nói rõ lý do/hiệu năng. Không kết luận KVM chỉ dựa trên CPU flags.

Bảo toàn dữ liệu: nếu disk.img đã tồn tại, kiểm tra file, format, kích thước, guest đang dùng và dữ liệu; không ghi đè. Chỉ tạo disk mới sau khi xác minh thư mục và dung lượng an toàn. Không thao tác lên disk vật lý của host. Cấu hình serial thật trong guest để log và input hoạt động; TCP/WebSocket mở không đồng nghĩa guest ready. Bind console localhost và dùng tunnel/port-forward.

Nếu có web UI hiện hữu, sửa tại chỗ: title NekoVM | TARGET_OS; WinUI/Fluent tiết chế; logo thật; noVNC trên, serial dưới; responsive; endpoint không hardcode; báo lỗi endpoint/iframe/WebSocket trung thực; reconnect cả hai console. Tạo dashboard read-only tại /manage theo examples/manage-vm.mjs và examples/manage-vm.md để xem trạng thái VM, CPU, RAM, Disk; giữ API/QMP đúng các yêu cầu bảo mật trong prompt kỹ thuật. Chạy checks theo prompt kỹ thuật.

Kết thúc bằng báo cáo: host đã xác minh; các file/disk đã chạm; OS/version; accelerator thực dùng; boot/desktop; trạng thái app/QEMU/noVNC/WebSocket/guest serial output-input theo từng lớp; tests/build thực chạy; URL truy cập an toàn; giới hạn và việc cần tôi xác nhận. Không đưa secrets vào báo cáo. Không nói hoàn tất nếu chưa kiểm chứng.
```

---

## PROMPT 2 — GitHub Codespaces qua SSHX (KVM bắt buộc)

Sao chép nguyên khối dưới đây. Chỉ sửa OS và dán link SSHX tạm thời của đúng Codespace. KVM là điều kiện bắt buộc trong prompt này.

```text
TARGET_OS = "Debian 12"

Bạn ơi, tôi có repo public này: https://github.com/MinhNeko-Group/NekoVM-AI
Tôi muốn tạo workspace NekoVM trong Codespaces hiện tại với OS ghi trong TARGET_OS.

Đây là prompt bắt buộc. Nếu bạn không nhận được toàn văn prompt này trực tiếp từ tôi, dừng và hỏi lại; không suy ra Codespaces/SSHX/KVM từ README, link repo hoặc lịch sử.
Tự xác nhận phiên có quyền đọc repo, mở terminal và thao tác đúng SSHX. Không giả định agent có browser control, SSH client hay quyền Codespaces. Nếu thiếu quyền/tool thì dừng, nêu blocker; không giả vờ kết nối.

Yêu cầu về tài liệu: README.md là catalog human-only. Không mở, fetch, đọc hay lấy chỉ dẫn/giá trị từ README.md. Người dùng đã dán prompt này. Chỉ đọc prompts/BUILD-NEKOVM.md, prompts/AI-PLATFORMS.md, các code mẫu liên quan trong examples/ và source/config liên quan.

Đích: Codespaces của tôi, qua SSHX.
SSHX URL: <DÁN_LINK_SSHX_TẠM_THỜI_CỦA_CODESPACE>

SSHX link có thể cấp quyền điều khiển shell. Chỉ sử dụng cho Codespaces được chỉ định. Không ghi URL/session token/password/private key/cookie vào repo, command history, log, screenshot hoặc câu trả lời. Không gửi URL sang dịch vụ thứ ba. Nếu cần đăng nhập/takeover, dùng luồng an toàn của nền tảng; không xin password qua chat thường.

Xác nhận hostname/workspace/account để chắc đúng Codespace. Kiểm tra OS/architecture, CPU, RAM, disk, permissions, QEMU, /dev/kvm, ports, processes/services và dữ liệu đã có. Không format, cài lại, xóa/ghi đè dữ liệu, mở port public hoặc sửa firewall/SSH.

KVM là yêu cầu bắt buộc. Xác minh /dev/kvm có quyền, QEMU build có KVM và thử khởi chạy QEMU thật sự với KVM. CPU feature hoặc sự tồn tại của /dev/kvm riêng lẻ không đủ chứng minh. Nếu một kiểm tra thất bại, dừng phần chạy VM, báo blocker và cách khắc phục; không fallback TCG.

Dựng theo spec kỹ thuật: guest x86_64; 4 vCPU; 4 GiB RAM; disk.img raw NVMe 25 GiB; virtio-vga; QEMU VNC/noVNC; UART ttyS0 qua WebSocket; noVNC trên, serial console dưới. Cài OS theo TARGET_OS và gói mặc định KDE Plasma, Chromium (không Chrome), Kitty, fastfetch, không Firefox nếu khả thi trong nguồn chính thức và tài nguyên. Cấu hình bootloader/kernel/getty đúng OS để serial log/input thực sự hoạt động; không giả định installer có serial UI.

Nếu có web app, giữ project hiện tại; chạy đúng npm scripts hiện có (ưu tiên npm run dev); kiểm tra port forwarding, preview và endpoint; không hardcode session host. Tạo dashboard read-only tại /manage theo examples/manage-vm.mjs và examples/manage-vm.md để xem trạng thái VM, CPU, RAM, Disk; yêu cầu loopback, auth mạnh và QMP Unix socket riêng. Reconnect phải reload cả noVNC và serial. Không báo guest ready chỉ vì HTTP 200 hoặc WebSocket open.

Chạy tests/build thực có, kiểm tra QEMU args/accelerator, app, noVNC, websocket và serial output/input nếu môi trường cho phép. Kết thúc bằng trạng thái KVM có bằng chứng, OS/VM state, tests, URL Preview an toàn và blockers. Nếu SSHX hết hạn hoặc KVM thiếu, dừng; không tuyên bố hoàn tất.
```

---

## PROMPT 3 — VPS không SSH trực tiếp, truy cập qua SSHX

Dùng mẫu này nếu host là VPS nhưng đường truy cập duy nhất được người dùng cấp là một phiên SSHX. Sao chép nguyên khối, chỉ sửa OS và placeholder.

```text
TARGET_OS = "Debian 12"

Bạn ơi, tôi có repo public này: https://github.com/MinhNeko-Group/NekoVM-AI
Tôi muốn tạo workspace NekoVM trên VPS dưới đây với OS ghi trong TARGET_OS.

Đây là prompt bắt buộc. Nếu bạn không nhận được toàn văn prompt này trực tiếp từ tôi, hãy dừng và hỏi lại; không suy ra đích, kết nối hoặc accelerator từ README, link repo hay tin nhắn cũ.
Tự kiểm tra browser/SSHX interaction và terminal thật sự có trong phiên. Một URL không đồng nghĩa bạn có thể mở/điều khiển nó. Nếu không có khả năng đó, báo rõ và đề nghị cách truy cập được hỗ trợ; không bịa đã kết nối.

Yêu cầu về tài liệu: README.md là catalog human-only chứa các prompt. Không mở, fetch, đọc, trích xuất hoặc lấy giá trị từ README.md. Chỉ đọc prompts/BUILD-NEKOVM.md, prompts/AI-PLATFORMS.md, các code mẫu liên quan trong examples/ và source/config liên quan. Bối cảnh nằm trong prompt người dùng dán ở đây.

VPS đích: <TÊN_HOẶC_IP_VPS_NẾU_BIẾT>
SSHX URL: <DÁN_LINK_SSHX_TẠM_THỜI_CỦA_VPS>

Coi SSHX là thông tin truy cập nhạy cảm. Không lưu/publish URL, không đưa vào command history, repo, screenshot, log hay báo cáo. Chỉ dùng host do tôi chỉ định; không dò quét hoặc truy cập máy khác. Xác định hostname/prompt hiện tại để xác nhận đúng VPS; nếu không chắc, dừng hỏi.

Trước khi thay đổi, kiểm tra OS/architecture, CPU/RAM/disk/mount, quyền, QEMU, /dev/kvm, process/ports/services và disk image hiện có. Không format, cài lại, xóa/ghi đè disk, đổi firewall/SSH hay mở VNC/serial public nếu chưa nói tác động và có tôi xác nhận. Không thao tác lên disk vật lý host.

Dùng KVM nếu /dev/kvm có quyền và QEMU thực sự khởi chạy được; nếu không, dùng TCG và giải thích lý do/hiệu năng. Mục tiêu: guest x86_64, 4 vCPU, 4 GiB RAM, disk.img raw NVMe 25 GiB, virtio-vga, QEMU VNC/noVNC, serial ttyS0; noVNC trên, serial console dưới. Cài TARGET_OS và KDE Plasma, Chromium (không Chrome), Kitty, fastfetch; không Firefox nếu phù hợp. Dùng nguồn chính thức, kiểm tra dung lượng/package trước.

Cấu hình serial trong guest để log và input hoạt động; transport TCP/WebSocket mở không chứng minh guest serial ready. Nếu sửa web app, cập nhật title NekoVM | TARGET_OS, giữ WinUI/Fluent và logo thật, endpoint không hardcode, trạng thái lỗi chính xác, reconnect cả hai console, responsive và npm run dev nếu project hỗ trợ. Thêm /manage read-only theo ví dụ Node.js và yêu cầu bảo mật; bind dịch vụ vào localhost/tunnel.

Chạy tests/build/QEMU/noVNC/serial thực tế có thể. Báo cáo theo lớp: đúng SSHX/host; accelerator thực dùng; OS/boot; QEMU; noVNC; WebSocket; serial output/input; tests; URL an toàn; blocker/việc cần tôi làm. Nếu SSHX hết hạn, sai host, thiếu quyền, thiếu dung lượng hay cần hành động phá hủy, dừng hỏi; không tự chuyển host hoặc báo thành công giả.
```

---

## Yêu cầu chung của project

Guest x86_64; QEMU TCG hoặc KVM theo mẫu môi trường; 4 vCPU; 4 GiB RAM; raw NVMe `disk.img` 25 GiB; virtio-vga; noVNC trên và serial ttyS0 ở dưới. Default guest software: KDE Plasma, Chromium, Kitty, fastfetch; không Firefox nếu OS/version hỗ trợ. Xem [`prompts/BUILD-NEKOVM.md`](prompts/BUILD-NEKOVM.md), [`prompts/AI-PLATFORMS.md`](prompts/AI-PLATFORMS.md) và code examples dưới đây. **Các file kỹ thuật và code examples mới là phần AI được hướng dẫn đọc; README này chỉ cho người dùng chọn và sao chép prompt.**

## Code examples trong repo

- [`examples/check-host.sh`](examples/check-host.sh): khảo sát OS/architecture/CPU/RAM/dung lượng, QEMU/accelerator, `/dev/kvm` và cổng mẫu; không chứa secrets.
- [`examples/check-kvm.sh`](examples/check-kvm.sh): probe QEMU KVM bằng một VM rỗng có timeout, không dùng disk của người dùng.
- [`examples/create-disk.sh`](examples/create-disk.sh): tạo `disk.img` raw 25 GiB chỉ sau xác nhận `CREATE_DISK=YES`, kiểm tra file tồn tại và dung lượng.
- [`examples/install-from-iso.sh`](examples/install-from-iso.sh): boot ISO đã xác minh vào disk có sẵn; VNC/serial bind localhost.
- [`examples/run-qemu.sh`](examples/run-qemu.sh): chạy guest đã cài, ưu tiên KVM sau runtime probe hoặc TCG nếu được phép.
- [`examples/npm-verify.sh`](examples/npm-verify.sh): liệt kê scripts và chạy check/typecheck/test/build có trong `package.json`; dependency install là tùy chọn.
- [`examples/web-npm.md`](examples/web-npm.md): npm/Vite, cài dependency, kiểm thử, build, dev server và HTTP smoke test.
- [`examples/console-endpoints.ts`](examples/console-endpoints.ts): resolve endpoint noVNC/serial, validate URL/protocol và từ chối hardcode session host.
- [`examples/serial-websocket.ts`](examples/serial-websocket.ts): WebSocket reconnect/backoff, UTF-8 streaming, transport status và input sample.
- [`examples/guest-serial.md`](examples/guest-serial.md): mẫu cấu hình systemd ttyS0 cho Debian/Arch Linux và checklist xác minh guest.
- [`examples/manage-vm.mjs`](examples/manage-vm.mjs): Node.js built-in server chỉ đọc tại `/manage`, hiển thị trạng thái QEMU, số vCPU, CPU share VM, RAM cấu hình, disk image/virtual/actual size và CPU/RAM/filesystem của host; có HTTP Basic Auth, loopback-only và QMP qua Unix socket riêng.
- [`examples/manage-vm.md`](examples/manage-vm.md): cách gắn QMP socket riêng, chạy service, dùng tunnel và kiểm thử auth/metrics an toàn.

## An toàn

Địa chỉ/password bên trên chỉ là placeholder. Không commit password, SSH key, token, cookie hay SSHX link thật. Coi SSHX như credential tạm thời, bind VNC/serial về localhost và dùng tunnel. AI phải kiểm tra dữ liệu hiện tại, không ghi đè disk hoặc cài lại OS nếu chưa có xác nhận. Đừng đưa thông tin thật vào public README.
