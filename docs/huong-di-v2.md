# LearnSkillz · Học đa môn qua từng lần sửa sai

> Đây là tài liệu thiết kế ban đầu. Xem [bản v2 đã triển khai](../README.md) và [cách chạy trên Linux](trien-khai.md) để đối chiếu chức năng, lệnh chạy và giới hạn hiện tại.

**Đề xuất sản phẩm**

[Kiến trúc và chuyển dữ liệu](kien-truc-v2.md) · [Bài mẫu cho người biên soạn](vi-du/bai-giam-gia.json)

> Một tuần sau khi được chữa bài, người học có tự giải được một câu mới cùng kỹ năng không?

Đó là câu hỏi nên quyết định những gì có mặt trong bản đầu. Tôi đề xuất xây một ứng dụng web luyện tập đa môn bằng tiếng Việt. Mỗi lần sai dẫn tới một lời giải phù hợp, một cơ hội thử lại và một lần kiểm tra sau đó. Tài sản quan trọng nhất sẽ là các nhóm bài đã được biên soạn tốt, có thể phân biệt những cách hiểu sai khác nhau.

**Quyết định kỹ thuật** — Xây v2 theo từng luồng hoàn chỉnh với TypeScript, SvelteKit và PostgreSQL. Giữ mã Web Forms trong [LangSkillz/](../LangSkillz/) để đối chiếu. Chỉ đầu tư công cụ nhập dữ liệu sau khi tìm thấy dữ liệu thật cần giữ.

**Giả định để ra quyết định** — Một người phát triển, ưu tiên trình duyệt trên điện thoại và máy tính. Nhóm thử đầu tiên là sinh viên Việt Nam đang học các môn có tài liệu tiếng Anh. Chưa có bằng chứng về nhu cầu trả tiền, số người dùng cũ hay yêu cầu vận hành liên tục. Xem [so sánh công nghệ và điều kiện chọn .NET](kien-truc-v2.md#2-chọn-công-nghệ).

## 1. Bắt đầu bằng một lỗi mà hai môn cùng giải thích được

Một sinh viên đọc *The price of a jacket fell by 20% from $150* và chọn **$30**. Đáp án này chưa cho biết bạn ấy đọc sai tiếng Anh, nhầm số tiền tiết kiệm với số phải trả hay chỉ bấm nhầm. Cách xử lý đó là phần đáng xây nhất.

| Thời điểm | Người học thấy gì? | Hệ thống làm gì? |
| --- | --- | --- |
| Lần đầu | Một câu thực tế, có thể trả lời ngay | Ghi riêng lần thử đầu tiên. Nếu đúng, bỏ qua câu phụ. |
| Khi sai | “Trong câu này, *fell by 20%* nghĩa là gì?” | Nếu nhầm *by* với *to*, đưa ví dụ đối chiếu. Nếu đúng, hỏi “Giảm 20% thì còn bao nhiêu phần trăm?” |
| Chữa bài | “30 USD là số tiền giảm. Giá mới là 150 − 30 = 120 USD.” | Ghép lời giải với lựa chọn thực tế. Nếu cả hai câu phụ đều đúng, vẫn chữa theo đáp án đã chọn và nhắc kiểm tra đại lượng cần tìm. |
| Thử ngay | Túi giá 80 USD, giảm 25%. Tự nhập số tiền còn lại. | Đổi ngữ cảnh và dạng trả lời. Ghi đây là bài luyện ngay sau lời giải. |
| Sau 7 ngày | Một câu về giá thẻ tháng chưa từng xuất hiện | Đo lần tự giải đầu tiên. Hiển thị kết quả cũ và mới cùng lời nhắc có căn cứ. |

Câu phụ cung cấp **manh mối**, chưa đủ để gắn nhãn “yếu tiếng Anh” hoặc “yếu Toán”. Cho người học chọn lại phần muốn xem, kể cả khi hệ thống đoán sai. Lời mời ôn giữ trung tính, chẳng hạn “Đã 7 ngày từ bài giảm giá. Thử một tình huống mới nhé.” Sau khi nộp, người học mới thấy lời giải cũ và mới cạnh nhau.

[Bộ mẫu 5 câu](vi-du/bai-giam-gia.json) là dữ liệu biên soạn có cả đáp án. Có thể dùng nó để viết kiểm thử đầu tiên. Khi chạy thật, máy chủ giữ lời giải và câu dự phòng, chỉ gửi nội dung của lượt hiện tại.

## 2. Vì sao đi theo hướng này?

| Sản phẩm và tài liệu gốc | Điều đã có | Quyết định cho LearnSkillz |
| --- | --- | --- |
| [OLM](https://olm.vn/gioi-thieu/chuong-trinh-giang-day) | Chương trình đa môn, nội dung thích ứng theo người học | Khởi đầu bằng một nhu cầu cụ thể của sinh viên. Việc phủ toàn bộ chương trình phổ thông cần nguồn lực biên soạn lớn. |
| [Khan Academy](https://support.khanacademy.org/hc/en-us/articles/360037494231-What-are-Mastery-Challenges) | Chọn kỹ năng đã học để ôn cá nhân hóa | Mỗi mục trong **Hôm nay** cho biết lý do được chọn và dẫn về lần làm trước. |
| [Brilliant](https://brilliant.org/math/practice/) | Bài tương tác từng bước và phản hồi khi làm | Đầu tư vào câu phụ và lời giải theo từng lỗi thường gặp. Chỉ tách bước khi cần. |
| [Anki](https://docs.ankiweb.net/manual/deck-options#fsrs) | Lập lịch ôn thẻ dựa trên khả năng nhớ | Có thể thử FSRS cho từ vựng sau này. Với bài vận dụng, cần kiểm tra bằng đề mới. |

Đây là đối chiếu tính năng do các bên công bố. **Giả thuyết khác biệt** cần thử với người dùng là họ sẵn sàng trở lại vì ứng dụng giải thích được vướng mắc giữa các môn và cho thấy lần này họ đã tự làm được gì. Chưa đủ cơ sở để kết luận thị trường đang thiếu tính năng này.

### Bằng chứng và giới hạn

- [Agarwal và cộng sự, 2021](https://eric.ed.gov/?id=EJ1319572) tổng hợp 50 thí nghiệm trong lớp học về tác dụng của việc tự nhớ lại kiến thức. Bối cảnh nghiên cứu chưa đại diện đầy đủ cho người học Việt Nam. Cho người học thử trước khi mở lời giải.
- [Phân tích gộp về luyện cách quãng, 2025](https://www.mdpi.com/2076-328X/15/6/771) tổng hợp 22 báo cáo, ghi nhận lợi thế trung bình của luyện cách quãng so với học dồn. [Hướng dẫn của IES](https://ies.ed.gov/ncee/WWC/PracticeGuide/1/Published) cũng khuyến nghị xen kẽ ví dụ có lời giải với bài tự làm. Mốc 7 ngày là lựa chọn để thử nghiệm, chưa phải lịch tối ưu.
- [Bastani và cộng sự, PNAS 2025](https://pubmed.ncbi.nlm.nih.gov/40560616/) ghi nhận trong một thử nghiệm Toán phổ thông, nhóm dùng giao diện chat tự do có thể làm bài kém hơn sau khi bỏ hỗ trợ. Tránh suy rộng sang mọi công cụ AI. Đo riêng kết quả tự làm và kết quả có trợ giúp.

## 3. Sản phẩm đầu tiên

**Chủ đề mở màn — Đọc số liệu bằng tiếng Anh.** Có thể mời sinh viên năm nhất ở cùng một nhóm học để quan sát. Hai môn cùng góp vào một mục tiêu thực tế. Người học vào thẳng tình huống mình đang cần luyện.

| Nhóm bài | Tiếng Anh | Toán | Bài vận dụng |
| --- | --- | --- | --- |
| Giảm giá | *fell by* và *fell to* | Tính phần còn lại | Đọc giá bán cuối |
| So sánh | *as many as* và *more than* | Tỉ số và phần chênh lệch | So sánh số người tham gia |
| Đọc biểu đồ | *percentage points* và *percent* | Chênh lệch tuyệt đối và tương đối | Đọc thay đổi của một tỉ lệ qua hai năm |

Làm trọn nhóm giảm giá trước. Khi luồng dùng được, mở rộng thành 3 nhóm × 2 tình huống × 5 câu, khoảng 30 câu do người biên soạn duyệt. Mỗi tình huống có một câu đầu, tối đa hai câu phụ, một câu thử lại và một câu kiểm tra sau. Đây là ngân sách cho thử nghiệm một vòng. Muốn ôn nhiều chu kỳ cần thêm câu tương đương đã duyệt.

### Bốn màn hình cần làm tốt

1. **Hôm nay** đưa thẳng tới bài đến hạn, lý do ôn và thời lượng ước tính. Khi trống, mời bắt đầu đúng một tình huống mới.
2. **Luyện tập** có một câu mỗi lượt, chọn đáp án hoặc nhập số, phản hồi bằng chữ, thao tác tốt bằng bàn phím và điện thoại. Có thể bỏ qua câu phụ để xem lời giải, ghi nhận đã xem trợ giúp.
3. **Sổ lỗi** ghép câu gốc, lựa chọn, lời giải và ngày ôn. Phân biệt “Đã xem cách làm”, “Đã tự làm lại” và “Đã tự giải được sau 7 ngày”. Mở lại lời giải giữ nguyên kết quả cũ. Nếu xem lời giải của cùng tình huống trong lúc ôn, hệ thống ghi nhận có trợ giúp.
4. **Soạn bài** cho tác giả xem thử từng nhánh, nhận cảnh báo khi thiếu lời giải hoặc hết câu dự phòng, rồi xuất bản phiên bản mới. Bản đầu có thể nhập tệp có kiểm tra và xem trước. Chỉ xây trình soạn thảo đầy đủ khi có người khác biên soạn thường xuyên.

**Cách mở rộng sang môn khác.** Mỗi môn bổ sung kỹ năng và bộ bài. Chẳng hạn, với Sinh học có thể ghép đọc biểu đồ với hiểu tốc độ tăng trưởng, dùng lại cách chọn đáp án và nhập số. Một bài tự luận cần tiêu chí và người chấm riêng. Chỉ thêm kiểu bài mới khi nội dung cụ thể đòi hỏi. Học phần, ghi danh và theo dõi tiến độ vẫn dùng chung.

### Chưa đưa vào bản thử

Kho video, chợ khóa học, thanh toán, bảng xếp hạng, ứng dụng native, lớp học trực tuyến và chatbot tổng quát. Nếu biên soạn quá chậm, thử dùng AI gợi ý phương án nhiễu và biến thể từ tài liệu được phép dùng. Tách bản nháp, kiểm tra đáp án bằng quy tắc, yêu cầu tác giả duyệt và lưu nguồn. Dừng thử nghiệm nếu thời gian duyệt cộng sửa vượt thời gian tự viết hoặc chất lượng giảm.

## 4. Kế hoạch cho một người

Ước lượng **8–12 tuần toàn thời gian** để chạy thử kín, với điều kiện đã quen phát triển web, quen TypeScript và chưa cần khôi phục hệ thống cũ. Đây là dự trù để ưu tiên, chưa phải cam kết. Đánh giá lại sau tuần thứ hai.

| Mốc | Bàn giao | Điều kiện đi tiếp |
| --- | --- | --- |
| Tuần 1 | Thử câu chiếc áo với 5 sinh viên, hỏi về lần gần nhất họ đọc sai đề. Kiểm kê dữ liệu cũ. | Quan sát được lỗi đáng giải quyết và người học hiểu câu phụ. Nếu đề quá dễ, lấy ví dụ thật từ học phần của họ khi được phép. |
| Tuần 2 | Một luồng chạy trên Linux từ bài mẫu tới nộp, chữa, thử lại và xem lịch ôn bằng đồng hồ thử nghiệm. | Mở lại trang vẫn còn kết quả. Đảo vị trí đáp án và gửi trùng đều không làm đổi điểm. Đo thời gian để người soạn thêm được tình huống thứ hai. |
| Tuần 3–4 | Tài khoản, quyền tác giả theo khóa, ghi danh, phiên bản đề, nhập và xem trước bài. | Hai người soạn có thể tạo bài trùng tên. Lịch sử làm bài trước khi sửa đề vẫn đúng. |
| Tuần 5–6 | Hôm nay, sổ lỗi, bài ôn chưa thấy, ba nhóm nội dung. | Đo được lần trả lời độc lập. Nếu hết đề mới, hệ thống báo thiếu và loại đề lặp khỏi phép đo. |
| Tuần 7–8 | Thử kín với khoảng 15–30 người, kiểm tra trên điện thoại, diễn tập phục hồi. | Có ít nhất một đợt theo dõi đến ngày 9. Ghi lại cả người không quay lại. |
| Tuần 9–12 khi cần | Sửa nội dung khó hiểu, xử lý lỗi và lặp thử nghiệm. | Chỉ mở thêm môn sau khi một tác giả thứ hai tạo được nhóm bài mà không sửa mã lõi. |

### Đo điều gì?

Chọn **một lần đầu cho mỗi cặp người học và tình huống**. Theo dõi riêng nhóm sai ban đầu. Tính từ ngày nộp câu đầu và giữ mốc này khi người học thử lại. Câu ôn mở từ ngày 7. Chốt số liệu sau hết ngày 9.

- **Tỷ lệ quay lại** = số cặp có làm bài ôn mới trong ngày 7–9 chia số cặp đã đi hết cửa sổ theo dõi. Ghi riêng số cặp thiếu đề mới.
- **Tỷ lệ tự giải trong nhóm quay lại** = số cặp làm đúng ngay lần đầu trên câu mới, không mở trợ giúp, chia số cặp có làm bài ôn mới trong cửa sổ đó. Tính là đã làm nếu người học nộp đáp án hoặc chủ động mở lời giải của câu ôn. Lượt có trợ giúp vẫn ở mẫu số. Chỉ mở trang rồi thoát chưa tính là đã làm.
- **Kết quả trên toàn nhóm** = số cặp tự giải đúng chia số cặp đủ thời gian theo dõi. Ví dụ, 20 cặp đủ hạn, 10 quay lại và 8 tự giải đúng cho ra 50%, 80% và 40%. Mười cặp vắng mặt chưa cho biết năng lực thực tế.

Câu đã thấy, kể cả bản sửa câu chữ của cùng một đề, không được tính là câu mới. Đối chiếu độ khó bằng người biên soạn. Nhóm nhỏ chủ yếu cho biết luồng có dễ hiểu và đáng dùng tiếp hay không. Để quy kết mức cải thiện cho câu phụ, cần so sánh với nhóm chỉ nhận lời giải chuẩn, phân nhóm theo người học và cùng điều kiện kiểm tra.

**Quy tắc quyết định thử nghiệm** — Nếu tỷ lệ quay lại theo cặp dưới 50%, phỏng vấn người bỏ dở trước khi đầu tư thuật toán lịch ôn. Nếu quay lại nhưng vẫn mắc cùng lỗi, kiểm tra cách giải thích và độ tương đương của đề. Nếu học tốt nhưng soạn chậm, ưu tiên công cụ tác giả. Đây là ngưỡng vận hành tự đặt cho đợt thử nhỏ.

## 5. Định vị LearnSkillz

**LearnSkillz — Hiểu chỗ sai. Tự làm được lần sau.**

Tên mới giữ phần “Skillz” quen thuộc của đồ án và mở rộng từ ngôn ngữ sang mọi kỹ năng có thể luyện tập. Dùng nhất quán **LearnSkillz** trên giao diện và `learnskillz` trong định danh kỹ thuật mới.

Sau thử nghiệm, nếu sinh viên tự quay lại, đầu tư vào lộ trình cá nhân và thư viện bài. Nếu người dạy muốn tái sử dụng các nhóm bài, thử một lớp nhỏ với chức năng giao bài và thống kê lỗi chung. Chỉ thử gói thu phí khi đã quan sát được nhu cầu lặp lại và người dùng sẵn sàng trả tiền.
