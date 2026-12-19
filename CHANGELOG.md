# Changelog

## 1.6.0 — Extended Lilly evidence

- Opt into accidental fortitudes, solar conditions and considerations including planetary hours. A selected timeline adds ordered contact paths, boundaries, degree gaps and elapsed astronomical time. Existing requests retain their response shape. [English](docs/release-1.6.0.md) · [Tiếng Việt](docs/release-1.6.0.vi.md)

## 1.5.0 — Optional Lilly timeline and accidental dignities

- Request house and motion evidence and an ordered two-significator timeline, including third-party contacts, stations, sign changes and supported perfection patterns. [Contract and scope](docs/release-1.5.0.md)

## 1.4.0

Horary Lilly adds seven-body essential dignities, directed reception and inclusive turned houses. [Worked 1.3.0 comparison and conventions](docs/release-1.4.0.md).

## 1.3.0 — Transit Range

- Opt in with `includeTransitRange` to resolve natal house crossings, stationary touches, full orb windows and groups with domain evidence. Forecast also accepts a fixed-offset civil date range of 1–366 days. [Integration example](docs/release-1.3.0.md)

## 1.2.2 — Explicit Lilly Horary conventions

- Select `lilly-1647-v1` for planetary half-orbs, lunar in-orb continuity and proximity to the following Regiomontanus cusp. Omitting the selector preserves the 1.2.1 calculation. [Conventions and example](docs/release-1.2.2.md)

## 1.2.1 — Python wheel file inventory

- Omit ZIP directory entries from the Python wheel’s `RECORD`. Verify the file
  list, SHA-256 hashes and sizes in both final platform wheels before publication.
- The npm, Python and NuGet packages use the same 1.2.1 version. Horary
  calculations and SVG rendering use the API introduced in 1.2.0.
  [Packaging details](docs/release-1.2.1.md)

## 1.2.0 — Horary question charts

- Add the `horary` operation for a question moment and a selected house. The
  default `western-traditional-v1` ruleset uses Regiomontanus houses, traditional
  domicile rulers and seven classical bodies. The response identifies the
  effective ruleset and reports whether the Moon completes a major aspect
  before its next tropical sign ingress, with event times.
- Accept a local civil time for the question through `calculateFromLocal`.
- Support polar Regiomontanus charts in both zodiacal directions, including
  house assignments, significators and SVG. Horary reports the direction in
  `calculation.houseOrder`. See the [1.2.0 release record](docs/release-1.2.0.md).

## 1.1.3 — scoped 7mlabs MIT permission in packages

- Ship the additional standard MIT text, explicit 7mlabs contribution inventory, permission-scope guide and updated NOTICE in the registry packages and corresponding-source archives for the first time. Preserve the original AGPL text, Swiss provenance and all third-party notices.
- Retain `AGPL-3.0-only` for the complete public native package. The separate MIT permission covers only identified 7mlabs-owned contributions; Swiss code/data and combined-distribution rights remain subject to their own terms.
- Keep public APIs, calling conventions, calculation algorithms, default payload fields, ABI and schema version unchanged; advance only package/engine release identifiers. Reuse the existing macOS ARM64/Linux x64 target matrix.
- Refresh Vietnamese/English README, binding documentation and licensing guides. Preserve all historical 1.1.2 artifacts and release evidence.
- Pin the .NET build SDK to 10.0.404 with exact SDK selection, so a newer SDK preinstalled on a runner cannot change the managed assembly's compiler. Keep the full cross-platform assembly identity gate.
- Track candidate, publication and public-install evidence in [the 1.1.3 release record](docs/release-1.1.3.md); no new compatibility claim is inferred merely from the license-file update.

## 1.1.2 — Python Linux x64 packaging

- Add an audited Python 3.10+ Linux x64 wheel for glibc 2.38+ alongside macOS ARM64. Keep calculation algorithms, existing APIs and default JSON contracts unchanged.
- Include corresponding source in both wheels and verify native identity against final coordinated artifacts.
- Require fresh final-wheel installs on Linux and macOS with Python 3.10 and 3.13; retain cross-binding parity and add public 1.1.1 upgrade comparisons.
- Update Python platform metadata and installation documentation.

## 1.1.1 — calculation metadata

- Add opt-in calculation operation and missing chart-kind tags with includeMetadata:true; preserve the frozen 1.1.0 response contracts for unchanged astronomical/query calls. Numeric results and existing request fields are unchanged.
- Retain source birth, house-assignment method and ruler-rule version in inspection queries with `includeMetadata: true`; default query responses preserve the closed legacy schema.
- Accept optional unverified caller declarations for supplied geometry; undeclared coordinates remain explicitly unspecified. Keep the public Rust Request struct unchanged.
- Regenerate the 17 example responses from the current engine.
- Add metadata regression tests and exact legacy-field comparisons with public 1.0.2 and 1.1.0, allowing only documented metadata additions and the existing 1.0.2 angular correction.


## 1.1.0 — 2026-11-02

- Add `operation: "davison"` with uncorrected/corrected variants, explicit UT1/arithmetic-geography provenance, relationship reports, local-time facade and existing natal SVG adapter. Includes derived UTC/place, provenance and relationship-scoped reports.

- Preserve the 1.0.x TypeScript Request union and overloads; add CalculationRequest for callers selecting Davison dynamically. Existing invocation shapes remain supported.
- Keep signed angular differences in the documented half-open range when floating-point rounding reaches +180 degrees.

## 1.0.2 — 2026-10-30

- Include the SVG JSON validation fix from 1.0.1 and correct pinned installation versions and corresponding-source references in all packaged READMEs.
- Add a source gate requiring binding documentation to match the current package version, so stale install/source instructions fail before packaging.
- 1.0.1 reached npm only; the coordinated release for npm, PyPI and NuGet is 1.0.2.

## 1.0.1 — 2026-10-30

- Reject duplicate SVG render request fields and duplicate render option fields before they can overwrite earlier values.
- Reject raw JSON binding arguments that attempt to inject replacement payload/options fields. Node.js, Python, .NET and C use the same corrected native service.
- Add regression checks for wrapper-field injection and duplicate options; valid chart rendering remains compatible.

## 1.0.0 — 2026-10-18

- Add optional offline `resolveBirthTime` and composed `calculateFromLocal`; preserve UTC-only calculation semantics. Pin IANA TZif data, reject gaps, require explicit fold choices, retain second offsets and time-resolution provenance.
- Add separate pure Rust SVG renderer with basic/advanced natal, A/B, synastry, composite and transit snapshot adapters; original-coordinate markers, outlined 7mlabs zodiac/planet glyphs and Plus Jakarta Sans labels, themes, custom symbol maps and coverage diagnostics.
- Add Node/Python/.NET/C service APIs, additive ABI exports and capabilities; local worker HTTP/preview/download harness.
- Fix UI in-sign minute formatting at sign boundaries. Upgrade pinned serde for service dependencies; refresh upstream dependency/font notices and verify numerical regressions separately.

- Python distribution: stable `1.0.0`, initial wheel for macOS 11+ ARM64 / Python 3.10+, with matching source snapshot and build instructions included. Other Python wheel targets require separate validation.
- Add selected extended natal points (Chiron, true/mean nodes, mean/osculating lunar apogee), modular SVG parts, JSON chart model, source-based house focus and grouped aspect colors.

## 0.10.1 — metadata fix

- Bỏ trường `homepage` của package npm theo lựa chọn của maintainer; trang npm không khai báo Homepage.
- Đồng bộ version core/SDK; thuật toán và JSON contract giữ nguyên.
- Bản `0.10.0` đã phát hành giữ nguyên metadata lịch sử.

## 0.10.0 — npm stable, 2026-10-03

- Chuyển package npm `@7mlabs/astrology` sang version `0.10.0` và kênh ổn định `latest`; lệnh cài chính là `npm install @7mlabs/astrology`.
- Đồng bộ version core và SDK Node/Python/.NET thành `0.10.0`; Python và .NET tiếp tục dùng artifacts local, chưa phát hành registry.
- Release tooling xác thực version và chọn dist-tag từ metadata: stable dùng `latest`, prerelease giữ kênh riêng. Source npm tiếp tục có `private: true`; chỉ tarball đã qua gate được publish.
- Phạm vi binary giữ macOS ARM64 và Linux x64/glibc 2.38+; UI renderer giữ version độc lập `0.9.0-alpha.1`.
- Bảy jobs build/kiểm chứng của [run 37098509933](https://github.com/7mlabs/sdk-astro/actions/runs/37098509933) qua; cùng tarball qua 339 conformance cases trên từng tổ hợp macOS ARM64/Linux x64 × Node 18/24, query/compression/TypeScript checks và full release checker. Publish bằng npm OIDC thành công.
- Run gốc báo lỗi ở bước kiểm tra registry sau publish do hết thời gian chờ metadata lan truyền. Xác minh registry thủ công sau đó kiểm tra identity/license, `latest = 0.10.0`, integrity và checksum; cài mới bằng tên package không có tag trên macOS ARM64/Node 24.19.0 qua natal, geometry, individual domains và compact exact roundtrip.
- Tăng cửa sổ xác minh registry lên 300 giây, dùng deadline và giới hạn thời gian cho từng request; regression tests bao phủ metadata/version/dist-tag lan truyền chậm và lỗi kéo dài.
- Tarball `7mlabs-astrology-0.10.0.tgz`: SHA256 `23e71995eb71119acbce39219edcb252d158aac63a3ddcb9b1210a5fe6d8755a`, 2.212.282 bytes, build từ commit `4322f811a7a0956645e6936d63465ef438379899`. Không dùng lại version public cho bytes khác.

## 0.10.0-alpha.1 — npm alpha, 2026-10-03

- Engine Rust chạy offline, provider Swiss Ephemeris/Moshier, Node-API và C ABI dùng chung.
- Natal, natal theo 10 lĩnh vực, synastry cặp đôi, midpoint composite, events, forecast, grouped query và geometry operations.
- Bộ nén payload riêng: compact roundtrip, focused selection, budgeted context và helpers calculate-with-context. Token metric là ước lượng bảo thủ theo UTF-8 bytes, chưa phải tokenizer cụ thể.
- Bindings và examples Node.js/TypeScript, Python, .NET, Rust, C; mẫu MCP local và UI renderer có bridge được inject.
- Schema JSON, reference fixtures, parity/fresh-install tests và docs.
- Chuẩn bị repo `7mlabs/sdk-astro`, metadata repository và CI candidate có artifact checksums/evidence. CI không publish registry.
- Build provider C99 trên Linux khai báo `_GNU_SOURCE` để có đủ libc file-offset/dl declarations; không đổi thuật toán thiên văn.
- Root refinement kiểm tra hữu hạn mốc JD lân cận khi số thực không thể chia bracket tiếp; vẫn yêu cầu residual thực và bracket đổi dấu đạt cùng tolerance.

Tarball npm alpha đã phát hành public với hai native binaries macOS ARM64 và Linux x64 (glibc 2.38+). CI run `37096125672` xác nhận 108 Rust tests, 339 cross-language conformance cases và consumer matrix Node 18/24; registry integrity/tag và cài mới trên macOS ARM64 đã được kiểm tra. Python/.NET vẫn là artifacts local, chưa phát hành PyPI/NuGet. Windows, macOS Intel, Linux ARM64 và Alpine/musl chưa có binary. Engine/SDK dùng AGPL-3.0-only; UI giữ MIT riêng.

UI renderer giữ version riêng `0.9.0-alpha.1`, tương thích payload schema `1.0`.

### Local candidate update — 2026-10-18

- Optional natal/natalDomains Chiron, true/mean North/South Nodes and
  mean/osculating lunar apogee; explicit point definitions, separate population,
  embedded pinned Swiss Chiron data and per-request provenance.
- Professional SVG preset with houses/angles, filtered aspect matrix and list;
  aspect color overrides by group/type, distinct default colors and line patterns, source-orb
  and phase filters, section overrides and explicit table truncation coverage.
- Updated schemas, TypeScript API, capabilities, developer examples and preview.
  This candidate is local; no registry publication in this change.

### Modular renderer candidate — 2026-10-18

- Independent ordered wheel, positions, houses, matrix, aspect-list and house-focus
  parts; render one part or compose a report while retaining the existing API.
- Source-derived JSON chart model with final viewBox coordinates, hit targets,
  original coordinates, house rulers and occupants, resolved styles and filters.
  Model-only output does not generate SVG or call the astronomical provider.
- House/point focus with highlight/isolate, one-hop related endpoints and explicit
  body/angle/cusp aspect categories. Missing source rulership is an explicit error.
- Node/Python/.NET convenience helpers, C/Rust JSON transport, schema/type updates
  and a playground that reuses one calculated payload across interactive views.
