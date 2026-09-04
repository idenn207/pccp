# Implementation Report: M3 — 근거 승계 원장

**Plan**: `.claude/plans/pccp-v0-m3-inheritance-ledger.plan.md`
**Branch**: `feat/pccp-v0-m1-ground-fc-coupon-ab`
**Date**: 2026-09-04

## Summary

지적 원장(`critiques[]`)과 `--critiques` 보고서를 넣고, `open_issues` 를 라운드 전환에서 승계하게
고쳤다. **검사 항목 순증은 0이다** — `rules.json` 은 5건 그대로다. 죽어 있던 규칙 하나
(`CLOSED-BY-RELABEL` 의 표기 변경 판별 가지)가 살아났고, 그것이 실제로 살아났다는 것을
`.pccp/fc-coupon-b` 라운드 3 전환으로 실측했다.

## Validation 0 — 편집 전 기준선 (한 번만 도는 기록)

**어떤 편집보다 먼저** 돌린 출력이다. 이후로는 다시 돌리지 않는다 — Task 6 이 라운드를 넘긴 뒤에는
영원히 실패하는 것이 정상이다. 결함 상태의 회귀는 `[CR1]`·`[CR1b]` 가 인라인 표본으로 계속 지킨다.

```
_previous keys: ["grounds"] round: 2 open_issues: 1
--- 이 파일의 최근 이력 ---
e55053b feat: 승인의 판본 결속과 --check-approval 게이트
9996fec feat: 0-근거 단계와 GROUND-LABEL-PROMOTION 규칙 + fc-coupon A/B 실측
OK: open_issues 가 승계되지 않는다 = 표기 변경 판별이 안 돈다
```

**G2 는 실재했다.** `_previous` 가 `grounds` 하나만 날랐고, 그래서 `closure_reason` 의 `prevById` 가
실운영에서 항상 비었다.

## Assessment vs Reality

| Metric | Predicted (Plan) | Actual |
|---|---|---|
| Complexity | Medium | Medium — 코드 한 파일, 문서 다섯, 표본 넷 |
| 새 검사 장치 | 0건 | **0건** (`rules.json` 5 → 5) |
| Files Changed | 13행 (Files to Change) | 9 수정 + 5 신규 = 14 (계획 외 1건: `round2-snapshot.json`, Validation 4 의 산출물) |
| selftest 건수 | > 56 | **82** |
| `[CR*]` 케이스 | 10개 이상 | **18줄 / 태그 10종** |

## Tasks Completed

| # | Task | Status | Notes |
|---|---|---|---|
| 1 | `critiques[]` 스키마와 기록 경로 | 완료 | `start.md` 뼈대 + `next.md` 6절 10단계 |
| 2 | `open_issues` 를 `_previous` 로 이관 (G2 수리) | 완료 | markdown 반쪽 + `assertLedgerSane` 강제 반쪽 |
| 3 | `--critiques` 보고서 | 완료 | 항상 exit 0. 배치는 강제보다 앞 |
| 4 | `/pccp:learn` 을 원장에 붙임 | 완료 | `hits` 를 `--critiques --json` 에서 읽는다 |
| 5 | 표본 4종과 자체 점검 | 완료 | `[CR1]`·`[CR1b]`·`[CR2]`~`[CR9]` |
| 6 | `fc-coupon-b` 라운드 3 실측 | 완료 | 사용자 지적 0건 — 아래 참조 |

### Task 2 — 배치 결정 (계획 대비 편차 1건)

`assertLedgerSane` 은 **`main()`** 에 있다. 계획의 D10·Task 3 순서 블록·Validation 3b·10b 가
전부 `main()` 을 규정하고, `--check-approval` 이 `lint()` 에 닿기 전에 끝나므로 `lint()` 안에
두면 그 경로가 강제를 안 밟는다.

**계획 Task 5 의 `[CR1]` 서술이 "`lint()` 가 `assertLedgerSane` 에서 throw 한다" 로 적혀 있어
D10 과 어긋났다.** D10 쪽을 따랐고, `[CR1]` 은 `assertLedgerSane` 을 직접 호출해 던지는지 본다.
배치 자체는 `[CR9]` 가 자식 프로세스 종료 코드로 잰다 — 함수 반환값으로는 볼 수 없는 사실이다.

`main()` 안의 최종 순서:

```
1. workDir 확인 → workPath 계산
2. --critiques 분기       ← 자기 read·자기 parse·자기 try/catch, 항상 exit 0
3. work.json 공용 parse
4. assertLedgerSane(work) ← throw → 바깥 catch → exit 2
5. --check-approval 분기
6. lint()
```

## Validation Results

| # | 검사 | 결과 |
|---|---|---|
| 0 | 편집 전 기준선 (G2 실재) | 통과 — 위 인용 |
| 1 | `--selftest` | **82건 통과**, `[CR*]` 18줄 |
| 1b | 표본 4종이 계획 값과 일치 | 통과 |
| 2 | `relabel-across-round --stage 발행` | exit **1**, 그 1 이 `CLOSED-BY-RELABEL` 임을 grep 으로 확인 |
| 3 | 재발 보고서 값 대조 | `total=4 by_user=3 by_self=1 backfilled=1`, 고유 type 3, recurring 1건(`rounds=[1,3]`), `c2` flag 1건 |
| 3 | flag 4종 | `f1=rule-id-missing f2=source-fault f3=quote-abs-path f4=enum-out-of-range`, 각 1건 |
| 3b | 배치 (표본) | `--check-approval`=**2** · `--critiques`=**0** · `--stage`=2 |
| 4 | 라운드 2 스냅샷 | `round 2 grounds 9 open_issues 1 ground.md fa94996c369f` |
| 5 | 승계 글자 대조 | 통과 — git HEAD 교차 확인 포함, `ground.md` 재생성 확인 |
| 6 | 새 라운드 승인 판정 | exit **3**, `verdict=missing` (`stale` 아님 → 원본 안 바뀜) |
| 7 | 실제 원장 지적 보고서 | 통과 — 3건, 표시 0건 |
| 8 | M1·M2 회귀 | `bound=0 stale=3 unbound=3 promotion=1 promotion-ok=0` |
| 9 | 규칙 수 불변 | **5건 그대로** |
| 10 | 강제가 실제 원장에서 문다 | before: `lint=2 check-approval=2 critiques=0` / after: `lint=0 check-approval=3 critiques=0` |
| 10d | 오탐 전수 | 표본 11종 전부 exit 2 아님 |

### Design Grounding

**N/A (no design trigger).** `impeccable-detect` 가 `design_signal=false reason=no-signal` 을 냈다 —
이 구현은 렌더링되는 UI 표면을 0건 만든다(JSON 원장 칸 · CLI 보고서 · 명령 산문). Phase 2.5.5c 캡처가
안 돌았으므로 Phase 3.7 은 완전 no-op 이고, Phase 3.6 finish 패스도 트리거 미발화로 건너뛰었다.

## Files Changed

| File | Action | Lines |
|---|---|---|
| `plugins/pccp/scripts/lint.mjs` | UPDATED | +259 |
| `plugins/pccp/commands/next.md` | UPDATED | +57 |
| `plugins/pccp/commands/learn.md` | UPDATED | +34 |
| `plugins/pccp/commands/ground.md` | UPDATED | +30 |
| `plugins/pccp/README.md` | UPDATED | +22 |
| `plugins/pccp/templates/ground-ledger.md` | UPDATED | +9 |
| `plugins/pccp/commands/start.md` | UPDATED | +4 |
| `plugins/pccp/templates/critique-ledger.md` | CREATED | 영어 (UI13) |
| `plugins/pccp/fixtures/relabel-across-round/work.json` | CREATED | |
| `plugins/pccp/fixtures/critique-recurrence/work.json` | CREATED | |
| `plugins/pccp/fixtures/ledger-unsane/work.json` | CREATED | |
| `plugins/pccp/fixtures/critique-flags/work.json` | CREATED | |
| `.pccp/fc-coupon-b/work.json` | UPDATED | 라운드 3 실측 |
| `.pccp/fc-coupon-b/ground.md` | UPDATED | 라운드 3 파생 뷰 |
| `.pccp/fc-coupon-b/round2-snapshot.json` | CREATED | Validation 4 의 산출물 |

## Deviations from Plan

1. **`[CR1]` 의 호출 지점** — 계획 Task 5 는 "`lint()` 가 throw 한다" 로 적었으나 D10 은
   `main()` 을 규정한다. D10 을 따랐다 (위 Task 2 항목 참조). 계획 내부 불일치이지 설계 변경이 아니다.
2. **`quote` 절대 경로 판별을 정규식 상수가 아니라 함수로 썼다** — `quoteHasAbsPath()`. 역슬래시가
   포함된 정규식 리터럴이 패치 전송 중 훼손돼, `String.fromCharCode(92)` 로 역슬래시를 만들고
   나머지는 백슬래시 없는 정규식 둘로 갈랐다. 판별 대상(드라이브 문자 / 역슬래시 / 선두 슬래시)은
   계획과 같다.
3. **`round2-snapshot.json` 이 `Files to Change` 에 없다** — Validation 4 가 만들라고 지시한
   파일이므로 계획의 산출물이지만 표에는 안 적혀 있었다.

## Issues Encountered

- **plan-codex 영수증이 `stale` 로 넘어갔다.** Phase 2.5.4 가 `## Codex Implementation Review` 를
  계획 본문에 넣도록 **강제하는데**, 그 append 가 plan hash 를 바꿔 상위 영수증을 stale 로 만든다.
  기계적으로 확인했다 — 그 1141바이트 절만 떼면 해시가 영수증의 `sha256:a158b96b…` 로 정확히
  되돌아온다. 다른 drift 는 0이다. M1·M2 도 같은 상태로 출하됐다(둘 다 plan-codex `plan_hash` 가
  현재 계획과 다르다). 게이트가 자기 발자국을 밟은 것이지 계획 변조가 아니다.
- **Codex 는 `MCCP_CODEX_DISABLED=1` 로 비활성이다.** first-class skip 이고 라운드 캡이
  `codex-disabled` 로 1에 pin 됐다. `codex_verdict=skipped` 로 봉인했다.
- **security-reviewer 를 못 띄웠다.** 이 세션은 Agent 도구 호출이 사용자 지시로 금지돼 있다.
  영수증에 `security_skipped=true` 로 봉인했으므로 downstream `/mccp:pr` 가 fail-closed 로 막힌다.
  변경의 보안 표면은 재사용뿐이다 — `critiques[].source` 는 기존 `passageSourceFault` 를 그대로
  부르고 새 검증기를 쓰지 않는다.

## Tests Written

| Test | Cases | Coverage |
|---|---|---|
| `lint.mjs --selftest` `[CR1]`~`[CR9]` | 18 assertions / 10 tags | 강제 발화·비발화, 재발 산술, flag 4종, 배치(자식 프로세스), 깨진 입력 |
| `fixtures/` 4종 (`[CRFIX:*]`) | 8 assertions | 표본이 저장소에 있고 실제로 돈다 |

기존 56건 → **82건**. 회귀 0건.

## 이 마일스톤이 증명하지 않는 것

계획의 Acceptance 가 이미 적어 둔 것을 그대로 옮긴다 — 실측이 그것을 바꾸지 않았다.

- **"동일 유형 지적 재발 0건" 은 증명되지 않았다.** 표본 1이고, 원장이 재발을 *탐지할 수 있다*
  까지가 M3 의 범위다.
- **사용자 지적은 0건이다.** 라운드 3에서 사용자가 지적하지 않았고, 그래서 `by: 사용자` 를
  **0건으로 적었다 — 지어내지 않았다.** 원장에 든 3건은 전부 `by: 자기관측` · `backfilled: true`
  이고 지표 분모가 아니다.
- **`--critiques` 는 아무것도 막지 않는다.** 막는 것은 여전히 셋뿐이다.
- **Task 2 의 markdown 지시를 읽고 올바르게 실행하는 것은 여전히 모델의 일이다.**
  `assertLedgerSane` 이 하는 일은 안 지켰을 때 조용하지 않게 만드는 것이지, 지키게 만드는 것이 아니다.
- **`/pccp:ground` 가 실제로 실행됐다는 것은 완전히는 증명되지 않는다.** Validation 5 가
  `ground.md` 재생성 여부로 키 손편집과 가르지만, `ground.md` 까지 같이 위조하면 구분되지 않는다.

## Next Steps

- [ ] `/mccp:code-review` 또는 `/mccp:pr` — 단, `security_skipped=true` 때문에 PR 게이트가
      fail-closed 로 막힌다. security-reviewer 를 띄울 수 있는 세션에서 다시 돌리거나
      명시적 override 가 필요하다.
- [ ] 지적 재발 지표는 2·3번째 과제로 누적한다 (PRD §Risks — 3과제 전까지 가설을 검증된 것으로
      취급하지 않는다).
