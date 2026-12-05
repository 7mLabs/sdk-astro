# 1.5.0 · William Lilly Horary

## Dùng trong ứng dụng

Với câu “Đối tác có trả tiền cho tôi không?”, ví dụ 1.4.0 đã xác định Sao Thủy đại diện cho khoản tiền và Sao Thổ đại diện cho người hỏi. Trên cùng lá số, ứng dụng có thể chọn hai hành tinh đó, xem lại ba ngày trước và quét bảy ngày tiếp theo. Tại thời điểm hỏi, hai hành tinh nằm ngoài orb của các góc chính. Sáu sự kiện liên quan đến ít nhất một hành tinh xuất hiện trong kỳ. Kết quả này mô tả diễn biến trên lá số. Người dùng cần giao dịch thực tế để xác nhận ngày nhận tiền. [Đầu vào](../examples/horary-lilly-timeline.json) · [Hai trường kết quả thực tế](../examples/horary-lilly-timeline-evidence.json)

## Integration

Pass the example JSON to the existing Node, Python or .NET calculator. The request selects an ordered pair of distinct classical body IDs, including rulers supplied by a turned house. If both roles share a ruler, show the shared role from 1.4.0 rather than requesting a self-aspect. Both options are independent. Omitting the whole selection keeps the 1.4.0 fields and avoids the extra scan.

```js
const { calculate } = require('@7mlabs/astrology');
const input = require('../examples/horary-lilly-timeline.json');
const { accidentalDignities, timeline } = calculate(input).data.lillyEvidence;
const byId = new Map(timeline.events.map(event => [event.id, event]));
for (const finding of timeline.mechanisms) {
  console.log(finding.kind, finding.eventIds.map(id => byId.get(id).utc));
}
```

### Accidental dignities

The implemented subset is the house and direct/retrograde rows on p. 115. House points are +5 in houses 1/10, +4 in 4/7/11, +3 in 2/5, +2 in 9, +1 in 3, −2 in 6/8 and −5 in 12. The SDK uses its Lilly five-degree allowance for the following cusp and exposes both house numbers. Direct motion gives +4 and retrograde −5. For the Sun, Moon, or absolute speed at most 10⁻⁸ degrees/day, motion points are omitted. The rows are independent. No total for the historical table is computed. [Lilly, table p. 115](https://www.skyscript.co.uk/CA/CA_DH.pdf#page=73)

### Timeline and rule coverage

The scan uses the existing geocentric event solver. The window runs from the question instant minus 0–31 UT1 days (inclusive) to that instant plus 1–31 UT1 days (exclusive), within supported years. All seven classical planets are searched. The result shows events involving either selected body and any additional events cited by a finding. Each has UTC, UT1, an ID within this response and a phase relative to the question. A relative station is a zero of the difference in the two longitude speeds. Events within half a second of the question are marked atQuestion. Numeric time ordering does not establish precedence within half a second.

The status refers to the selected pair's closest oriented major aspect within the planetary half-orbs at the question. The exact contact, a change of sign, a station or relative station ends that continuous segment. Later contacts remain in the chronological event list. An application still active at the end has status openAtEnd. A separating branch may lack a historical contact if the requested history is too short. An empty findings list means no supported pattern was established from the evidence in this window.

| Finding | Conditions checked |
| --- | --- |
| Direct | The selected branch reaches exact contact in its current segment without either of the supported third-body obstruction patterns. This is geometric evidence, including for square and opposition. |
| Translation | The principal planets are separating within orb. A traditionally lighter body has just separated from one and applies to the other. The source receives it by domicile, triplicity or term at the question. Both contacts are found with no intervening major aspect of the translator. |
| Collection | The principal signs do not behold each other and the pair lies outside major-aspect orb. Both apply to the same traditionally heavier planet, both receive that planet by essential dignity at the question, and both contacts perfect in the window. |
| Prohibition | A lighter third body makes two verified contacts in order, with the lighter principal and then the heavier principal, before the two principals reach their expected contact. This implements Lilly’s sequential bodily/aspect examples. |
| Frustration | A conjunction is applying. The heavier principal first reaches conjunction with a still heavier third body. Both exact contacts and their ordering must be established. |
| Refranation | A direct, lighter applicant moving faster towards conjunction turns retrograde before contact while the heavier target stays direct. A relative station alone does not qualify. A preceding ingress terminates this test. |

The SDK uses the conventional light-to-heavy order Moon, Mercury, Venus, Sun, Mars, Jupiter, Saturn and the reception directions already returned by 1.4.0. Findings use conservative same-segment tests, the specified major aspects, and reception at the question instant. Other readings, zodiacal contacts after sign changes, additional fortitude rows, and predictions of real-world outcomes fall outside these classifications. [Lilly, Book I pp. 110–113](https://benebellwen.com/wp-content/uploads/2014/06/william-lilly-christian-astrology-all-three-books.pdf) · [Lilly, Book II, chapter on perfection](https://zodiac.stream/library/lilly/23-to-know-whether-a-thing-demanded-will-be-brought-to-perfection-yea-or/)

The public integration test compares an exact Sun–Moon opposition against the US Naval Observatory minute and checks the same contact retrospectively. Five dated ephemeris cases in the regression fixture exercise translation, collection, prohibition, frustration and refranation through the public calculator. For example, at 12:00 UTC on 21 June 2026, select Mercury and Jupiter with three days of history and nine days forward to see the relative turn and Mercury’s retrograde station. Synthetic event sequences test qualifying and near-miss cases for each supported pattern. [USNO reference fixture](../neutral-engine/crates/astro-core/tests/fixtures/usno-moon-phases-2026.json) · [Timeline regression fixture](../tests/conformance/horary-lilly-timeline.json)
