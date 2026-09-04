# Ground ledger — `fc-coupon-b`, round 3

> This is a document format, not a check.

Derived from `.pccp/fc-coupon-b/work.json` → `grounds[]` by `/pccp:ground`, in the same run that writes it.
`work.json` is canonical. Editing this file changes nothing the checker reads.

## 이 라운드에 새 문서가 0건이다

step 1 에서 물었고 답은 "라운드 2 이후 새로 확보한 서비스 문서 없음" 이었다. 그래서 9건을 **그대로
재등록했다** — 승격도 강등도 증거 교체도 없다. `GROUND-LABEL-PROMOTION` 은 라벨이 올라갔을 때만 무는데
아무것도 안 올라갔으므로 이 라운드는 통과한다. 없는 근거를 지어내지 않는다.

라운드 전환 자체는 여전히 값을 한다. 라운드가 3으로 올라가 라운드 2의 승인 9건이 전부 물러났고,
`_previous` 가 라운드 2 상태를 두 칸(`grounds` · `open_issues`)으로 들고 있다.

## Grounds

| id | claim | label | kind | source | text (verbatim, 앞부분) | change vs previous round |
|---|---|---|---|---|---|---|
| gb1 | GA4 주간 활성 27,008명은 사람 수가 아니다 | `실측 관측` | query | `GA4:property-548669119` | alimtalk 경로군 고유 URL 수와 GA4 사용자 수를 같은 기간·같은 필터로 대조… | unchanged |
| gb2 | 주간 고객 접점 개설은 약 6,400건이다 | `실측 관측` | query | `GA4:property-548669119` | page_view 를 page_path 로 나눠 /alimtalk/step-one 의 주간 고유 URL 수… | unchanged |
| gb3 | 주간 약 2,430건이 막힌 화면에 도달해 버려진다 | `실측 관측` | query | `GA4:property-548669119` | /alimtalk/used-analysis-permission 과 /alimtalk/expired-access-link 의 고유 URL 합… | unchanged |
| gb4 | 자료없음이 화면에서 실패와 갈리지 않는다 | `문서화된 규칙` | passage | `.pccp/fc-coupon-b/sources/service-evidence.md` | 자료없음 넷은 분류를 갖지만 그 분류가 화면에서 실패와 갈리지 않고… | unchanged |
| gb5 | 고객은 계정을 만들지 않는다 | `문서화된 규칙` | passage | `.pccp/fc-coupon-b/sources/service-evidence.md` | 비회원은 A축의 여집합인 비로그인 표면 | unchanged |
| gb6 | 막힌 화면만 재접속률이 정상의 2배가 넘는다 | `추론` | passage | `.pccp/fc-coupon-b/sources/service-evidence.md` | 정상 단계 0.9~1.2 / used 2.1 / expired 2.5 | unchanged |
| gb7 | 본인확인을 한 세션당 6.38번 연다 | `보고된 진술` | passage | `.pccp/fc-coupon-b/sources/service-evidence.md` | /mok-auth/window 사용자 475 · 조회 3,031 · 조회/사용자 6.38 | unchanged |
| gb8 | 활동 FC 수의 상한 | `가정` | passage | `.pccp/fc-coupon-b/sources/service-evidence.md` | /main 이 비로그인 접근 가능한지가 이 갈림길을 정한다. 지금은 GA4 만으로 못 가른다. | unchanged |
| gb9 | 쿠폰은 새 자리가 아니라 기존 동선에 넣는다 | `문서화된 규칙` | passage | `.pccp/fc-coupon-b/sources/service-evidence.md` | 쿠폰을 새로 만들 자리에 넣는 것이 아니라, 이미 매주 6,400명이 지나가고… | unchanged |

- `change vs previous round` 는 `_previous.grounds` 하고만 대조한다. 한 라운드 뒤까지이고, **근거에
  한정된 서술이다** — 승격 검사가 사다리를 한 칸씩 밟으므로 직전 라운드만 필요하다.
- 라운드별 전문은 `git log -p .pccp/fc-coupon-b/work.json` 이다. `.pccp/` 가 tracked 라서 매 라운드가
  이미 커밋이다. 1라운드 상태는 `.pccp/fc-coupon-b/round1-grounds.json` 에도 남아 있다.

## 미해결 항목도 이번 라운드부터 승계된다

라운드 2까지 `_previous` 는 `grounds` 하나만 날랐다. 그래서 `closure_reason` 의 `prevById` 가 실운영에서
항상 비었고, **`CLOSED-BY-RELABEL` 의 표기 변경 판별 가지가 한 번도 안 돌았다.** 이 라운드 전환이 그것을
고쳤다 — `_previous.open_issues` 에 라운드 2의 `q-fc-upper` 가 열림 상태 그대로 실려 있다.

| id | 라운드 2 상태 | 라운드 3 상태 | 판정 |
|---|---|---|---|
| `q-fc-upper` | `열림` | `열림` | 아직 안 닫혔다. `/main` 비로그인 접근 여부를 코드로 확인해야 닫힌다 |

이제 이 항목을 대상(`target_hash`)과 판정(`predicate`)을 그대로 둔 채 `닫힘` 으로만 바꾸면
`CLOSED-BY-RELABEL` 이 exit 1 로 막는다. 라운드 2에서는 막지 못했다.

## Labels not used, and why

| label | count | note |
|---|---|---|
| `미상` | 0 | 1라운드의 gb8 하나가 2라운드에서 `가정` 으로 결속됐고 이번 라운드에 그대로다 |
| `가정` | 1 | gb8. 활동 FC 수 상한은 GA4 만으로 못 가른다는 문서 진술을 근거로 한 추정 구간이다 |

## 인용률

상위 라벨(`문서화된 규칙`·`실측 관측`) = 6 / 9 = **66.7%**. 라운드 2와 같다 — 근거가 안 바뀌었으므로
이 수치가 움직이면 그것이 오히려 오류다.

## 막힌 승격 시도

라운드 2의 기록이다. gb4 를 `문서화된 규칙` → `실측 관측` 으로 올리면서 증거를 그대로 두었고,
`GROUND-LABEL-PROMOTION` 이 exit 1 로 막았다. 그 시점의 `work.json` 사본이
`.pccp/fc-coupon-b/blocked-attempt/work.json` 이다. 이번 라운드에는 승격 시도가 0건이다.
