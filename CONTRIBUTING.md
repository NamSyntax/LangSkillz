# Đóng góp cho LearnSkillz

Bắt đầu bằng [hướng dẫn Linux](README.md#chạy-trên-linux). Mã ứng dụng nằm trong `web/`. Giữ thay đổi nhỏ, có thể chạy thử độc lập và mô tả hành vi người học nhìn thấy.

## Đề xuất bài mới

1. Xác định một kỹ năng có thể kiểm tra bằng tình huống thực tế. Ví dụ, học viên có thể phân biệt tiền được giảm với tiền cần trả.
2. Trong **Soạn bài**, viết một câu mở đầu, hai câu phụ giúp xác định chỗ dễ nhầm và một câu vận dụng. Dành riêng một tình huống tương đương cho lần ôn. Tham khảo [cấu trúc JSON](docs/vi-du/bai-giam-gia.json).
3. Xem trước đường đi khi trả lời đúng, sai và bỏ qua câu phụ. Kiểm tra đơn vị, cách diễn đạt, thứ tự lựa chọn và lời giải cho từng đáp án dễ nhầm.
4. Chỉ đưa vào kho mã nội dung bạn có quyền chia sẻ. Khi báo câu hỏi sai, cho biết tên bài, câu đang làm và cách tính hoặc nguồn đối chiếu.

## Thay đổi mã

Từ thư mục gốc, chạy `make install`, sau đó `make dev`. Trước khi gửi thay đổi, cài Chromium cho Playwright và chạy `make verify` theo [hướng dẫn kiểm thử](README.md#kiểm-thử).

- Khi đổi cách chấm hoặc chuyển câu, thêm ca kiểm thử trong [practice](web/src/lib/server/practice/). Kiểm tra cả tải lại, nộp trùng và việc giữ kín câu ôn.
- Khi đổi giao diện, kiểm tra màn hình nhỏ, điều hướng bằng bàn phím và chế độ giảm chuyển động. Với thay đổi luồng học, bổ sung [kịch bản trình duyệt](web/e2e/).
- Khi đổi cấu trúc dữ liệu, thêm một tệp SQL có số thứ tự mới trong [drizzle](web/drizzle/). Migration đã chạy được đối chiếu checksum.
- Khi mở pull request, ghi rõ hành vi trước và sau, cách thử và ảnh chụp nếu có thay đổi giao diện. Không gửi cookie, khóa truy cập, dữ liệu người học hay nội dung trong `web/.local/`.
