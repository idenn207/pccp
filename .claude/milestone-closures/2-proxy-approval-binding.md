# Milestone Closure — 2-proxy-approval-binding

## Milestone
- ID         : 2-proxy-approval-binding
- Name       : 대리물 승인 절차 실전 통과
- Plan       : `.claude/plans/pccp-v0-m2-proxy-approval-binding.plan.md`
- Plan hash  : 인수를 검증한 시점의 판본은 `sha256:920e36df…a4ae916` 이고, 이것이 PRD 가 결속하고 있던 값이다. 종결 절차가 그 계획에 `## Milestone Closure Provenance` 를 덧붙였으므로 **현재 판본의 해시는 달라진다** — PRD M2 행은 새 값으로 갱신했다. 이 문서의 해시를 계획이 stamp 하고 계획의 해시를 PRD 가 stamp 하므로, 여기에 계획의 최종 해시를 적으면 순환한다. 그래서 적지 않는다
- Status     : done
- Closed at  : 2026-09-03T01:32:14Z
- Closed by  : /mccp:milestone-close (run_id=2d3c1fb0-d280-46cb-b612-5508c8e4b645)

## Acceptance Condition

사용자가 `/goal` 에 넘긴 조건 (원문):

```
fc-coupon-b --check-approval exits 0 with all 5 stages bound at round 2,
lint.mjs --selftest exits 0, PRD M2 row reads complete with matching plan hash,
or stop after 15 turns
```

## Goal Loop Result

**세 절 중 둘은 루프 안에서 실행으로 통과, 셋째는 루프 안에서 구조적으로 만족 불가.**

| # | 절 | 판정 | 근거 |
|---|---|---|---|
| 1 | `fc-coupon-b --check-approval` exit 0, 라운드 2 · 5단계 결속 | 통과 | `node plugins/pccp/scripts/lint.mjs --work .pccp/fc-coupon-b --check-approval` → `라운드 2 · 판정: ok`, `0-근거`·`1-제목`·`2-구성`·`3-한장`·`4-전체` 전부 `묶임`, exit 0 |
| 2 | `lint.mjs --selftest` exit 0 | 통과 | `자체 점검 통과 (56건)`, `[AP1]`~`[AP16]` 전부 통과, exit 0 |
| 3 | PRD M2 행 `complete` + 해시 일치 | 루프 내 불가 → **락 exit 후 이행** | 해시는 진입 시점에 이미 일치(`920e36df…a4ae916` = `--hash-plan` 재계산값). 상태 글자 갱신은 `goal-phase-guard` 가 차단 |

추가로 돌린 독립 검증 (계획 §Validation 의 결정적 항목만 재현):

| 검사 | 결과 |
|---|---|
| fixtures `approval-bound` | exit 0 |
| fixtures `approval-stale` | exit 3 |
| fixtures `approval-unbound` | exit 3 |
| `.pccp/fc-coupon-b/work.json` | `round=2`, `stage=4-전체`, 절 9개, 빈 `body` 0건 |
| 라운드 2 승인 | `0-근거`·`1-제목`·`2-구성`·`3-한장`(2회)·`4-전체` |
| `.pccp/fc-coupon-b/draft.md` | 존재 (17,456 bytes) |

### 이 종결이 증명하지 않는 것

- **구현 보고서의 전량 재현이 아니다.** 계획 §Validation 14블록 중 결정적인 것(selftest · 표본 3종 · 실제 과제 결속 · 절 본문)만 이 세션에서 다시 돌렸다. M1 Validation 23블록 재실행(Task 0·1)은 재현하지 않았다.
- **보고서와 실측이 한 곳에서 어긋난다.** `.claude/PRPs/reports/pccp-v0-m2-proxy-approval-binding-report.md` 는 selftest 를 *"13개 전부 + 추가 5건 (총 47건)"* 으로 적었으나, 같은 커밋(`e55053b`)에서 실제 실행값은 **56건 · `[AP16]` 까지**다. 자기보고가 최종 코드보다 낡았다. 판정을 뒤집는 차이는 아니지만, 보고서 숫자를 인용하면 안 된다는 실측 1건이다.
- **승인의 인간 판단이 아니다.** M2 의 `3-한장`·`4-전체` 승인은 사용자가 내용 판단을 위임한 위임 승인이다. PRD §Success Metrics 의 "전량 폐기 0회" 는 *"사람이 읽고 반려하지 않았다"* 가 아니라 *"반려 기회에서 위임이 선택됐다"* 다 — PRD 에 이미 그렇게 적혀 있다.

## 이 종결이 드러낸 하네스 결함 2건

### D1 — acceptance condition 에 Phase 4 산출물을 넣으면 만족 불가가 된다

`goal-phase-guard` 는 락 활성 중 `Bash`·`Edit`·`Write` 를 default-deny 한다. 그런데 milestone-close 의
PRD 상태 갱신·closure doc 작성·plan stamp 는 **전부 Phase 4** 다. acceptance condition 에 그중 하나라도
넣으면 루프 안에서 원리상 참이 될 수 없고, Stop hook 이 무한히 막는다. 이번이 정확히 그 사례다
(조건문을 제안한 것은 어시스턴트다).

**규칙**: acceptance condition 은 **락 진입 전에 이미 참일 수 있는 것**만으로 짠다 — 테스트 종료 코드,
산출물 파일 존재, 실행 출력. 원장 상태 글자는 넣지 않는다.

### D2 — `goal-phase-guard` 가 `PowerShell` 툴을 막지 않는다 (미해결)

`Bash` 와 `Edit` 는 차단됐으나 `PowerShell` 툴 호출은 그대로 통과했다(이 세션의 `heartbeat` 호출로 확인).
heartbeat 자체는 명령 스펙이 허용하는 정상 사용이지만, 같은 경로로 `Set-Content` 를 쓰면 격리 invariant 가
통째로 뚫린다. **이번 세션에서 악용하지 않았다** — PRD 편집은 락 exit 이후에만 했다.

- 영향 범위: Windows 환경의 mccp 사용자 전체
- 조치 위치: mccp 쪽 `scripts/hooks/goal-phase-guard.js` 의 tool matcher
- PCCP 저장소에서 고칠 것은 없다 (mccp 는 별개 제품)

## 남은 미해결 (M2 가 닫지 않은 것)

- **Q7** — 하네스가 결과를 악화시킨 사례. M2 가 후보 1건을 만들었다: `3-한장` 승인이 `4-전체` 작업으로 죽어 재승인을 요구한 것. 악화인지 정상 대가인지 아직 안 갈린다.
- **Q8** — `3-한장` 승인을 절 단위로 묶을지. `3-한장`·`4-전체` 가 같은 필드(`SEC_BODY`)를 덮어 함께 죽는다. 2·3번째 과제에서 재승인 횟수를 센 뒤 결정.
- **표본 1** — 실제 과제 1건(`fc-coupon-b`)뿐이다. 일반화 근거가 아니다.

## Provenance
- Lock run_id        : 2d3c1fb0-d280-46cb-b612-5508c8e4b645
- Lock owner session : 5ebd539d-0694-4445-8e78-2d4c1595216d
- Plan source        : `.claude/plans/pccp-v0-m2-proxy-approval-binding.plan.md`
- Detection signal   : `{"availability":"available","goal_signal":false,"reason":"plan-missing","signal_ref":{"row":2,"name":"대리물 승인 절차 실전 통과","status":"in-progress"}}`
- Detection override : `goal_signal=false` 는 **거짓 음성**이다. `goal-detect.js:163` 의 `^\`+([^\`]+)\`+$` 가 셀 전체가 백틱으로 감싸진 경우만 벗기는데, PCCP 의 Plan 셀은 `` `경로` @ <hash> `` 형식이라 매치에 실패해 셀 전체를 경로로 읽는다. 계획 파일 실재와 해시 일치를 손으로 확인한 뒤 진행했다
- Implementation ref : `.claude/PRPs/reports/pccp-v0-m2-proxy-approval-binding-report.md` (커밋 `e55053b`) — **숫자는 위 §실측과 대조 후 인용할 것**
- mccp version       : 1.33.1
