# Ground ledger — `fc-coupon-b`, round 2

> This is a document format, not a check.

Derived from `.pccp/fc-coupon-b/work.json` → `grounds[]` by `/pccp:ground`, in the same run that writes it.
`work.json` is canonical. Editing this file changes nothing the checker reads.

## Grounds

| id | claim | label | kind | source | text (verbatim, 앞부분) | change vs previous round |
|---|---|---|---|---|---|---|
| gb1 | GA4 주간 활성 27,008명은 사람 수가 아니다 | `실측 관측` | query | `GA4:property-548669119` | alimtalk 경로군 고유 URL 수와 GA4 사용자 수를 같은 기간·같은 필터로 대조… | `추론` → `실측 관측`, 증거 교체(passage → query) |
| gb2 | 주간 고객 접점 개설은 약 6,400건이다 | `실측 관측` | query | `GA4:property-548669119` | page_view 를 page_path 로 나눠 /alimtalk/step-one 의 주간 고유 URL 수… | `보고된 진술` → `실측 관측`, 증거 교체 |
| gb3 | 주간 약 2,430건이 막힌 화면에 도달해 버려진다 | `실측 관측` | query | `GA4:property-548669119` | /alimtalk/used-analysis-permission 과 /alimtalk/expired-access-link 의 고유 URL 합… | `보고된 진술` → `실측 관측`, 증거 교체 |
| gb4 | 자료없음이 화면에서 실패와 갈리지 않는다 | `문서화된 규칙` | passage | `.pccp/fc-coupon-b/sources/service-evidence.md` | 자료없음 넷은 분류를 갖지만 그 분류가 화면에서 실패와 갈리지 않고… | unchanged (승격 시도 1회가 막혔다 — `blocked-attempt/` 참조) |
| gb5 | 고객은 계정을 만들지 않는다 | `문서화된 규칙` | passage | `.pccp/fc-coupon-b/sources/service-evidence.md` | 비회원은 A축의 여집합인 비로그인 표면 | unchanged |
| gb6 | 막힌 화면만 재접속률이 정상의 2배가 넘는다 | `추론` | passage | `.pccp/fc-coupon-b/sources/service-evidence.md` | 정상 단계 0.9~1.2 / used 2.1 / expired 2.5 | unchanged |
| gb7 | 본인확인을 한 세션당 6.38번 연다 | `보고된 진술` | passage | `.pccp/fc-coupon-b/sources/service-evidence.md` | /mok-auth/window 사용자 475 · 조회 3,031 · 조회/사용자 6.38 | unchanged |
| gb8 | 활동 FC 수의 상한 | `가정` | passage | `.pccp/fc-coupon-b/sources/service-evidence.md` | /main 이 비로그인 접근 가능한지가 이 갈림길을 정한다. 지금은 GA4 만으로 못 가른다. | `미상` → `가정`, 증거 신규 결속 |
| gb9 | 쿠폰은 새 자리가 아니라 기존 동선에 넣는다 | `문서화된 규칙` | passage | `.pccp/fc-coupon-b/sources/service-evidence.md` | 쿠폰을 새로 만들 자리에 넣는 것이 아니라, 이미 매주 6,400명이 지나가고… | new this round |

- `change vs previous round` 는 `_previous.grounds` 하고만 대조한다. 한 라운드 뒤까지다.
- 1라운드 상태는 `.pccp/fc-coupon-b/round1-grounds.json` 에 그대로 남아 있고, `_previous.grounds` 와
  바이트 대조된다.

## Labels not used, and why

| label | count | note |
|---|---|---|
| `미상` | 0 | 1라운드의 gb8 하나가 2라운드에서 `가정` 으로 결속됐다 |
| `가정` | 1 | gb8. 활동 FC 수 상한은 GA4 만으로 못 가른다는 문서 진술을 근거로 한 추정 구간이다 |

## 인용률

상위 라벨(`문서화된 규칙`·`실측 관측`) = 6 / 9 = **66.7%**. 1라운드는 2 / 8 = **25.0%** 였다.

## 막힌 승격 시도

gb4 를 `문서화된 규칙` → `실측 관측` 으로 올리면서 증거를 그대로 두었다. `GROUND-LABEL-PROMOTION` 이
exit 1 로 막았다. 그 시점의 `work.json` 사본이 `.pccp/fc-coupon-b/blocked-attempt/work.json` 이다.
