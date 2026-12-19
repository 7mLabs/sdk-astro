# Astro SDK 1.6.0 · Dữ kiện Horary theo William Lilly

[English](release-1.6.0.md) · [JSON đầu vào](../examples/horary-lilly-extended.json) · [Các giá trị đối chiếu](../tests/conformance/horary-lilly-extended.json)

Cùng một JSON dùng được với calculate trên Node và Python, Engine.CalculateJson trên .NET. Chọn `lilly-1647-v1`, bật `lillyAnalysis.extended`. Chế độ này luôn kèm dữ kiện nhà và chuyển động của 1.5.0, kể cả khi accidentalDignities là false. Nếu chỉ cần dữ kiện tại lúc hỏi thì bỏ timeline. Muốn xem diễn biến, ứng dụng chọn hai hành tinh cổ điển khác nhau, số ngày trước câu hỏi từ 0 đến 31 và số ngày sau từ 1 đến 31. Kỳ quét tính đầu kỳ, loại cuối kỳ. Lời gọi cũ giữ nguyên cấu trúc kết quả. Bộ mặc định western-traditional-v1 không nhận tùy chọn này.

```json
{"lillyAnalysis":{"extended":true,"timeline":{"bodyIds":["mercury","jupiter"],"historyDays":3,"futureDays":19}}}
```

Ví dụ tại TP.HCM lúc 19 giờ ngày 21/06/2026, sao Thủy và sao Mộc đang tiến tới giao hội. Bản 1.5.0 nhận diện đoạn kết thúc và hiện tượng đổi chiều trước khi đạt góc. Trong 1.6.0, xem thêm data.lillyEvidence.timeline.review. Khoảng cách còn 4,452658°. Chuyển động tương đối đổi chiều trước, rồi sao Thủy chuyển nghịch hành, sau đó sao Mộc đổi cung. Hai hành tinh chưa giao hội trong kỳ. Có chuỗi sao Thủy → Mặt Trăng → sao Hỏa → sao Mộc đi qua ranh giới. Chỉ riêng thứ tự này chưa đủ để xác nhận truyền sáng hay kết luận sự việc.

## Bảng phẩm chất ngẫu nhiên và điều kiện gần Mặt Trời

Số trang theo bản in năm 1647. Ghép accidentalDignities và fortitudes bằng bodyId. Điểm trong [bảng trang 115](https://upload.wikimedia.org/wikipedia/commons/6/63/Christian_Astrology_%28IA_ca-william-lilly%29.pdf#page=137) đi theo từng dòng. SDK không cộng thành điểm tổng. Phẩm chất thiết yếu và tiếp nhận vẫn ở [các trường của 1.4.0](release-1.4.0.md).

| Dữ kiện | Phép tính và quy ước |
| --- | --- |
| Nhà và chiều chuyển động | Giữ quy tắc 5° trước đỉnh nhà kế. Nhà 1/10 +5, 4/7/11 +4, 2/5 +3, 9 +2, 3 +1, 6/8 −2, 12 −5. Thuận hành +4, nghịch hành −5. Bỏ dòng chiều chuyển động cho hai nguồn sáng và tốc độ tuyệt đối ≤10⁻⁸°/ngày. |
| Nhanh hoặc chậm | So trị tuyệt đối của độ dịch chuyển ròng trong một ngày UT1 tiếp theo với 3548, 47436, 3548, 3548, 1887, 299, 121 giây cung lần lượt cho Mặt Trời, Mặt Trăng, Thủy, Kim, Hỏa, Mộc, Thổ. Nhanh +2, chậm −2, bằng nhau 0. Xem trang 57, 61, 65, 69, 72, 76, 80. Dùng 31′27″ cho sao Hỏa theo [ví dụ trang 178](https://upload.wikimedia.org/wikipedia/commons/6/63/Christian_Astrology_%28IA_ca-william-lilly%29.pdf#page=200) để xử lý khác biệt đơn vị ở trang 65. |
| Gần Mặt Trời | [Trang 113–114](https://upload.wikimedia.org/wikipedia/commons/6/63/Christian_Astrology_%28IA_ca-william-lilly%29.pdf#page=135). Dùng khoảng cách kinh độ ngắn nhất. Chọn dòng đầu thỏa điều kiện theo thứ tự Cazimi ≤17′ +5, Combust cùng cung và <8°30′ −5, Under the Sunbeams <17° −4, còn lại +5. Dung sai 10⁻¹⁰°. Không áp dụng cho chính Mặt Trời. 10° và 12° Bạch Dương thỏa Combust. 29° Song Ngư và 1° Bạch Dương chỉ thỏa Under the Sunbeams. |
| Phương vị và ánh sáng | Hiệu kinh độ có dấu so với Mặt Trời âm là oriental, dương là occidental, bỏ trống ở giao hội hoặc đối đỉnh. Hỏa, Mộc, Thổ được +2 ở phía oriental. Thủy và Kim được +2 ở phía occidental. Phía ngược lại −2. Mặt Trăng tăng sáng +2, giảm sáng −2, chỉ tính một dòng. |
| Góc sát độ | Theo [ví dụ trang 106](https://upload.wikimedia.org/wikipedia/commons/6/63/Christian_Astrology_%28IA_ca-william-lilly%29.pdf#page=128), SDK quy ước cùng số độ nguyên ở các cung tạo góc và trả thêm độ lệch thực tế. Giao hội/tam hợp/lục hợp với Mộc hoặc Kim +5/+4/+3. Giao hội/đối đỉnh/vuông với Thổ hoặc Hỏa −5/−4/−3. Giao hội nút Bắc/Nam trung bình +4/−4. Loại tự tiếp xúc. |
| Bị kẹp | Nằm hẳn giữa Hỏa và Thổ trong cùng một cung −5, giới hạn theo ví dụ trang 114. |
| Sao cố định | Regulus trong 6° +6, Spica trong 5° +5 theo [trang 179](https://upload.wikimedia.org/wikipedia/commons/6/63/Christian_Astrology_%28IA_ca-william-lilly%29.pdf#page=201), Algol trong 5° −5 theo trang 115. Tính cả biên, dùng kinh độ biểu kiến theo ngày hỏi từ [dữ liệu Swiss đóng kèm](../neutral-engine/crates/astro-provider-swiss/data/lilly-stars.txt). |

## Dữ kiện trước khi luận

[Trang 121–123](https://upload.wikimedia.org/wikipedia/commons/6/63/Christian_Astrology_%28IA_ca-william-lilly%29.pdf#page=143). considerations ghi độ cung Mọc đầu [0°,3°) hoặc cuối [27°,30°), danh sách cung mọc nhanh theo sách, chủ cung Mọc Combust, Thổ tại nhà hiệu dụng 1/7 và nghịch hành, câu hỏi thuộc nhà 7 hay không, chủ nhà 7 nghịch hành, ở vị trí suy hoặc trong giới hạn do Hỏa/Thổ quản. Mặt Trăng có độ thực, ba độ cuối (quy ước của SDK), nhóm Song Tử/Bọ Cạp/Ma Kết, Via Combusta [195°,225°), trạng thái vô định theo phép tính Lilly hiện có và danh sách ngoại lệ Kim Ngưu/Cự Giải/Nhân Mã/Song Ngư. SDK để người đọc xét ngoại lệ.

[Trang 483–484](https://upload.wikimedia.org/wikipedia/commons/6/63/Christian_Astrology_%28IA_ca-william-lilly%29.pdf#page=505). Chia riêng ngày và đêm thành 12 phần từ lúc tâm Mặt Trời qua chân trời hình học, bỏ qua khúc xạ. Đánh số 1–24, lấy thứ theo giờ Mặt Trời trung bình tại nơi hỏi lúc bắt đầu khoảng sáng hoặc tối. Từ chủ ngày, đi theo vòng Thổ, Mộc, Hỏa, Mặt Trời, Kim, Thủy, Mặt Trăng. Dò hai phía mỗi 5 phút tối đa một ngày rồi chia đôi khoảng tìm nghiệm. Gần cực có thể bỏ sót pha rất ngắn. Thiếu hai mốc bao quanh thì trả noBracket. So riêng chủ giờ với chủ cung Mọc, hai chủ tam hợp, chủ theo ngày đêm và tính chất gốc (trang 58–81). Tuổi, ngoại hình, hoàn cảnh, sức mạnh chủ tinh, trở ngại và cân nhắc giữa các dấu hiệu thuộc người đọc. SDK không phán lá số có được luận hay không.

## Kiểm tra sự hoàn tất góc và thời gian

[Trang 110–113](https://upload.wikimedia.org/wikipedia/commons/6/63/Christian_Astrology_%28IA_ca-william-lilly%29.pdf#page=132) và [125–126](https://upload.wikimedia.org/wikipedia/commons/6/63/Christian_Astrology_%28IA_ca-william-lilly%29.pdf#page=147). Khi bật extended, timeline.events chứa sự kiện của cả bảy hành tinh. Các [cơ chế của 1.5.0](release-1.5.0.md) giữ nguyên. review liệt kê các tiếp xúc xen giữa trước mốc đầu tiên trong tương lai gồm tiếp xúc của cặp, đổi cung, dừng, đổi chiều tương đối hoặc hết kỳ. Hai mốc cách nhau không quá 0,5 giây không đủ xác lập thứ tự. Mỗi tiếp xúc của cặp dẫn đến các ranh giới giữa lúc hỏi và lúc tiếp xúc. Mỗi mắt xích đi theo góc chính xác kế tiếp của hành tinh trung gian, loại trùng thời điểm và vòng lặp. Mã sự kiện chỉ dùng trong một kết quả. Chuỗi có thể qua ranh giới, chuỗi chưa nối đến đích được bỏ qua. Danh sách trống chỉ có nghĩa trong kỳ đang xét.

[Trang 175–176](https://upload.wikimedia.org/wikipedia/commons/6/63/Christian_Astrology_%28IA_ca-william-lilly%29.pdf#page=197). gapDegrees là khoảng cách đến nhánh góc chính gần nhất trong orb của cặp, ngoài orb trả null. Đọc cùng pha, tốc độ có dấu, tính chất cung và loại nhà hiệu dụng. Mốc thiên văn có UTC và UT1. offsetDaysUt1 là chênh lệch có dấu tính từ lúc hỏi. Đơn vị tượng trưng tùy ngữ cảnh. SDK không tự đổi số độ thành ngày xảy ra sự việc hoặc trả lời có/không.

[Kiểm thử bảng điểm](../neutral-engine/crates/astro-core/src/horary/conditions.rs) · [Chủ giờ và các ngưỡng](../neutral-engine/crates/astro-core/src/horary/considerations.rs) · [Chuỗi và thời gian](../neutral-engine/crates/astro-core/src/horary/analysis/review.rs) · [Kiểm thử qua SDK](../tests/services/horary.cjs)
