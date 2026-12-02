# 1.4.0 · Horary evidence for William Lilly

## Cùng một câu hỏi trên hai phiên bản

“Đối tác có trả tiền cho tôi không?” Ví dụ dùng TP.HCM ngày 20/11/2026 lúc 10:58:40 UTC+7. Người gọi chọn nhà 7 cho đối tác và nhà thứ 2 tính từ nhà 7 cho tiền của đối tác. SDK cung cấp dữ kiện để người dùng hoặc ứng dụng luận câu hỏi.

| Dữ kiện | Bản 1.3.0 | Bản 1.4.0 |
| --- | --- | --- |
| Người hỏi và đối tác | Nhà 1 do Sao Thổ cai quản; nhà 7 do Mặt Trời cai quản | Cùng hai chủ tinh |
| Tiền của đối tác | Ứng dụng tự đếm và tra chủ tinh từ 12 đỉnh nhà | Nhà 8, Xử Nữ, chủ tinh Sao Thủy. Vai trò này có chủ tinh riêng |
| Phẩm chất | Có kinh độ, ứng dụng tự tra bảng | Sao Thổ ở Bạch Dương, rơi vào thế suy (*fall*); Sao Kim ở Thiên Bình, tại cung mình cai quản |
| Tiếp nhận | Ứng dụng tự tra hai chiều | Sao Thổ tiếp nhận Mặt Trời theo *term*; Mặt Trời tiếp nhận Sao Thổ theo *exaltation* và *triplicity* của lá số ban ngày |

Chạy bản 1.3.0 với [yêu cầu cũ](../examples/horary-lilly-request.json). Trên 1.4.0 dùng [cùng thời điểm, thêm lựa chọn nhà phái sinh](../examples/horary-lilly-partner-money.json). Có thể bỏ `turnedHouse` để chỉ lấy bảng phẩm chất và tiếp nhận. Cùng JSON dùng được với Python và .NET.

## Integration and conventions

```js
const { calculate } = require('@7mlabs/astrology');
const input = require('../examples/horary-lilly-partner-money.json');
const { lillyEvidence } = calculate(input).data;
console.log(lillyEvidence.turnedHouse.significator); // H8, Virgo, Mercury
console.log(lillyEvidence.receptions.filter(r => r.receiverBodyId === 'sun' && r.receivedBodyId === 'saturn'));
```

* **Dignities.** Each of the seven classical bodies has its sign, degree in sign, five positive dignity rulers, its own dignities, and separate detriment and fall flags. An empty ownDignities array means the planet has no essential dignity at that longitude. Exaltation applies throughout the sign. A null ruler means none of the seven classical planets holds that exaltation. The triplicity lord uses the chart's sect. Water uses Mars both day and night. Terms follow Lilly's published Ptolemaic table; faces use 10° divisions beginning with Mars in Aries. A boundary degree belongs to the division starting there. [Lilly, Christian Astrology, pp. 101–104, table](https://www.skyscript.co.uk/essential_dignities.html)
* **Sect.** The SDK takes the geometric altitude of the geocentric solar centre at the question location and UT1 instant. Altitude ≥ 0° selects day. This convention uses the true horizon, without refraction, solar radius or terrain. Read the numeric altitude next to the sect, including at high latitudes.
* **Reception.** Each directed record names the receiving planet (holder of one or more dignities at the other planet's longitude), the received planet and every qualifying positive dignity. The reverse record, when present, makes both directions mutual; the grounds can differ. These are dignity-based relationships independent of aspect, without self-edges, numeric weight or inferred intentions. [Lilly, Christian Astrology, p. 112](https://lib.wildla.in/books/Christian%20Astrology%201-2%20by%20William%20Lilly.pdf)
* **Turned house.** Select baseHouse and relativeHouse in 1–12. Inclusive counting gives `1 + ((baseHouse + relativeHouse - 2) % 12)`. The result reports the radix cusp, sign, traditional ruler and all querent/quesited roles sharing that ruler. The application assigns the real-world roles. Omitting the selection returns a null turnedHouse. The western-traditional-v1 profile keeps its original indicators. [Lilly, Of the Twelve Houses](https://www.skyscript.co.uk/ca_downloads.html)
