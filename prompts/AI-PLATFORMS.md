# Dùng NekoVM-AI với Manus, Claude, Z.ai và AI khác

Repo không phụ thuộc vào một mô hình hay nhà cung cấp AI cụ thể. Có thể đưa prompt cho Manus, Claude, Z.ai hoặc AI coding agent khác, nhưng quyền truy cập VPS/Codespaces phụ thuộc vào phiên bản, gói dịch vụ, connector và công cụ thực sự được bật trong phiên, không chỉ vào tên mô hình.

## Quy tắc chung

1. **Bắt buộc dán toàn văn đúng một prompt trong tin nhắn người dùng** (được sao chép từ một trong bốn prompt tại [`USER-PROMPTS.md`](USER-PROMPTS.md)). Link repo không thay thế prompt môi trường đó. AI phải đọc `README.md` và toàn bộ file văn bản được Git theo dõi trong repo, gồm `prompts/`, `examples/` và cấu hình liên quan. Bỏ qua `.git`, cache, dependencies, build outputs, image/ISO và binary; không in secrets.
2. Chỉ thay `TARGET_OS` trong prompt đã chọn. Mặc định là Debian 12. Không thay OS bằng cách tìm-thay toàn repo.
3. Nói rõ máy/môi trường nào là đích và chỉ cung cấp SSHX URL hoặc credential qua cơ chế phù hợp của nền tảng. Không commit hoặc lưu secrets.
4. Nếu tin nhắn user không chứa toàn văn prompt môi trường, AI phải hỏi người dùng chọn/paste prompt trước; không tự suy ra môi trường đích và chưa được thực thi. Sau đó kiểm tra công cụ hiện có: repo viewer, terminal, SSH client, browser control, port-forwarding. Nếu thiếu, AI phải báo giới hạn và xin chuyển sang một cách truy cập được hỗ trợ.
5. Yêu cầu AI báo sự thật theo từng lớp: đọc repo; xác thực host; QEMU đã chạy; accelerator thực dùng; guest đã boot; noVNC hiển thị; WebSocket mở; serial nhận output/input; tests/build đã chạy. Không chấp nhận kết luận chỉ dựa vào một endpoint HTTP 200.

## Manus

Dùng khi Manus task có quyền vào terminal/cloud computer hoặc browser/control phù hợp. Cung cấp repo public và chọn prompt theo nơi VM chạy. Nếu cần phiên đăng nhập, trang web tương tác hoặc SSHX cần browser takeover, AI phải xin thao tác takeover/credential theo luồng an toàn của Manus thay vì yêu cầu password trong tài liệu hoặc commit. Preview link chỉ tồn tại nếu môi trường tạo được web preview; đừng coi preview là public deployment.

## Claude

Dùng prompt như nội dung thuần. Nếu phiên Claude có terminal/SSH tool hoặc môi trường coding được nối với đúng VPS/Codespace, nói rõ đó là môi trường đích và cho phép AI dùng đúng tool. Nếu chỉ là chat không có remote execution, Claude không thể tự SSH chỉ nhờ link repo/SSHX; có thể yêu cầu Claude chuẩn bị lệnh/script, rồi người dùng chạy chúng và cung cấp output đã che secrets để Claude tiếp tục. Không để AI yêu cầu dán private key/password vào repo hoặc chat thông thường.

## Z.ai

Dùng prompt như nội dung thuần trong Z.ai hoặc agent tích hợp của nó. Chỉ yêu cầu thực thi remote khi session thực sự có terminal/SSH/browser integration tới host mục tiêu. Nếu Z.ai chỉ hỗ trợ hội thoại mà không có truy cập môi trường, yêu cầu nó lập kế hoạch/lệnh kiểm tra; chủ máy chạy lệnh, rồi chia sẻ output đã lọc để AI hoàn thành phân tích. Không suy đoán năng lực theo tên model hoặc giao diện.

## AI agent bất kỳ

Các nguyên tắc tương tự: công cụ nào thật sự được cấp thì mới sử dụng; không có tool thì dừng tại hướng dẫn, không giả lập thao tác. Với SSHX, link là bearer access credential; AI cần có browser/session khả dụng để mở và tương tác, hoặc user tự dùng terminal đang có. Nếu platform không cho nắm quyền điều khiển trình duyệt, xin phương án user-run thay vì lách hạn chế.

## Mẫu yêu cầu thay thế khi AI không có remote access

```text
Bạn không có terminal/SSH/browser được nối với host đích. Đừng tuyên bố đã kết nối hoặc thay đổi máy. Hãy đọc repo và tạo kế hoạch/lệnh tối thiểu, có kiểm tra trước và rollback, rồi chờ tôi chạy. Không đưa secrets vào lệnh, file hoặc output. Tôi sẽ gửi lại kết quả đã che thông tin nhạy cảm để bạn tiếp tục.
```

## Quy tắc chứng minh

AI phải phân biệt “đề xuất”, “đã chạy lệnh”, “lệnh trả về thành công”, “service đang listen”, “guest đã boot” và “đã thao tác được trong guest”. Nếu chỉ có output một tầng, chỉ được báo kết quả tầng đó. Tool names/UI có thể khác nhau; nếu flow bảo mật của nền tảng yêu cầu user takeover hoặc xác nhận, làm theo flow đó.
