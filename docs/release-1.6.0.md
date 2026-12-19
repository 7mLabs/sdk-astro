# Astro SDK 1.6.0 · William Lilly calculation evidence

[Tiếng Việt](release-1.6.0.vi.md) · [Runnable JSON](../examples/horary-lilly-extended.json) · [Expected observations](../tests/conformance/horary-lilly-extended.json)

Use the same JSON with Node calculate, Python calculate and .NET Engine.CalculateJson. Select `lilly-1647-v1` and set `lillyAnalysis.extended` to true. This includes the 1.5 house and motion rows even if accidentalDignities is false. Omit timeline for chart-only facts. To add a trace, include the two classical bodies selected by the caller, historyDays 0–31 and futureDays 1–31. The window includes its start and excludes its end. Old requests retain their original shape. The default western-traditional-v1 never enables this analysis.

```json
{"lillyAnalysis":{"extended":true,"timeline":{"bodyIds":["mercury","jupiter"],"historyDays":3,"futureDays":19}}}
```

At 12:00 UTC on 21 June 2026 in Ho Chi Minh City, Mercury and Jupiter are applying. The 1.5 result identifies a segment ending and refranation. Now inspect data.lillyEvidence.timeline.review. The gap is 4.452658°, relative motion turns first, Mercury stations, then Jupiter changes signs. No exact pair contact occurs in the interval. One ordered path runs Mercury → Moon → Mars → Jupiter and crosses a boundary. Its presence alone establishes no translation or outcome.

## Accidental rows and solar conditions

The page numbers below refer to the printed 1647 edition. Read accidentalDignities and fortitudes together by bodyId. The [table p.115](https://upload.wikimedia.org/wikipedia/commons/6/63/Christian_Astrology_%28IA_ca-william-lilly%29.pdf#page=137) weights are per observation. No total is computed. Essential dignities and receptions remain in the [1.4 fields](release-1.4.0.md).

| Observation | Rule and convention |
| --- | --- |
| House and direction | Apply the existing 5° next-cusp allowance. Houses 1/10 +5, 4/7/11 +4, 2/5 +3, 9 +2, 3 +1, 6/8 −2, 12 −5. Direct +4, retrograde −5. Omit direction for Sun, Moon or absolute speed ≤10⁻⁸°/day. |
| Daily motion | Compare absolute net longitude travel over the next UT1 day with mean arcseconds 3548, 47436, 3548, 3548, 1887, 299, 121 for Sun through Saturn in SDK order. Swift +2, slow −2, equality 0. See pp.57, 61, 65, 69, 72, 76, 80 and [worked example p.178](https://upload.wikimedia.org/wikipedia/commons/6/63/Christian_Astrology_%28IA_ca-william-lilly%29.pdf#page=200). Mars uses 31′27″ there, resolving the units printed on p.65. |
| Solar distance | [pp.113–114](https://upload.wikimedia.org/wikipedia/commons/6/63/Christian_Astrology_%28IA_ca-william-lilly%29.pdf#page=135). Shortest longitude gap. Apply one row in order. Cazimi ≤17′ +5, else same-sign gap <8°30′ combust −5, else <17° under beams −4, else free +5. Threshold equality tolerance 10⁻¹⁰°. The Sun has no solar row. 10° and 12° Aries qualify for combustion. 29° Pisces and 1° Aries fall under beams. |
| Side and lunar light | Signed body minus Sun <0° oriental, >0° occidental. At conjunction/opposition leave side empty. Mars, Jupiter and Saturn gain +2 oriental, Mercury and Venus +2 occidental, opposite side −2. Moon waxing from conjunction toward opposition +2, waning −2. Count light once. |
| Partile contacts | SDK uses the same numbered whole degree in the relevant signs following [p.106 examples](https://upload.wikimedia.org/wikipedia/commons/6/63/Christian_Astrology_%28IA_ca-william-lilly%29.pdf#page=128). Return actual residual orb too. Jupiter or Venus conjunction/trine/sextile +5/+4/+3. Saturn or Mars conjunction/opposition/square −5/−4/−3. Mean north/south node conjunction +4/−4. No self contacts. |
| Besiegement | Strictly between Mars and Saturn in one sign −5. Conservative scope of the example on p.114. |
| Stars | Regulus within 6° +6, Spica within 5° +5 ([p.179](https://upload.wikimedia.org/wikipedia/commons/6/63/Christian_Astrology_%28IA_ca-william-lilly%29.pdf#page=201)), Algol within 5° −5 (p.115). Inclusive longitude distances. The bundled [Swiss catalog subset](../neutral-engine/crates/astro-provider-swiss/data/lilly-stars.txt) supplies apparent longitudes for the question date. |

## Considerations

[pp.121–123](https://upload.wikimedia.org/wikipedia/commons/6/63/Christian_Astrology_%28IA_ca-william-lilly%29.pdf#page=143). The considerations object reports Ascendant [0°,3°) and [27°,30°), the printed short-ascension list, combust rising ruler, Saturn in effective houses 1 or 7 and retrogradation, seventh-house question, ruler’s retrogradation, fall and Mars/Saturn term. Moon fields include exact degree, last three degrees (SDK convention for “late”), highlighted signs Gemini/Scorpio/Capricorn, Via Combusta [195°,225°), existing Lilly void status and exception signs Taurus/Cancer/Sagittarius/Pisces. List membership alone does not apply an exception.

[pp.483–484](https://upload.wikimedia.org/wikipedia/commons/6/63/Christian_Astrology_%28IA_ca-william-lilly%29.pdf#page=505). Divide local geometric sunrise–sunset and sunset–sunrise separately by 12, counting from 1 to 24. Use the local mean solar weekday of the opening crossing and cycle Saturn, Jupiter, Mars, Sun, Venus, Mercury, Moon from its day ruler. The solar centre uses zero altitude without refraction. A five-minute search in each direction for up to one day followed by bisection can miss very short polar phases. Missing brackets yield noBracket. The hour ruler is compared separately with the rising ruler, both triplicity rulers, the active ruler and base temperament (pp.58–81, Mercury’s own nature). Context, strength, affliction and weighing testimony stay with the caller. No fitness flag.

## Perfection audit and timing

[pp.110–113](https://upload.wikimedia.org/wikipedia/commons/6/63/Christian_Astrology_%28IA_ca-william-lilly%29.pdf#page=132) and [125–126](https://upload.wikimedia.org/wikipedia/commons/6/63/Christian_Astrology_%28IA_ca-william-lilly%29.pdf#page=147). With extended enabled, timeline.events includes events for all seven bodies. Existing [mechanism tests](release-1.5.0.md) retain their meaning. The review lists intervening contacts with either principal until the first future pair contact, ingress, station, relative turn or window end. A tie within 0.5 s is unordered. Each pair contact cites the boundaries between it and the question. Follow each intermediary’s next exact contact only, rejecting ties and repeated bodies. Chain IDs reference this response only. A path may span a boundary. Incomplete paths have no entry. Empty arrays cover only this scan.

[pp.175–176](https://upload.wikimedia.org/wikipedia/commons/6/63/Christian_Astrology_%28IA_ca-william-lilly%29.pdf#page=197). The gap is the absolute distance to the nearest oriented major aspect inside the pair moiety, null outside it. Read it with phase, signed speeds, sign modalities and effective house types. Each exact event has UTC and UT1. offsetDaysUt1 is a signed difference from the question. Symbolic units vary with context. The SDK gives no event date in the user’s life and no judgment.

[Table and solar tests](../neutral-engine/crates/astro-core/src/horary/conditions.rs) · [Hour and boundary tests](../neutral-engine/crates/astro-core/src/horary/considerations.rs) · [Paths and timing](../neutral-engine/crates/astro-core/src/horary/analysis/review.rs) · [Public service tests](../tests/services/horary.cjs)
