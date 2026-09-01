# PCCP — 기획용 하네스 마켓플레이스

기획 전용 Claude Code 플러그인. 개발용 하네스(MCCP)와 **별개 제품**이다.

- 플러그인 본체: [`plugins/pccp/`](plugins/pccp/README.md)
- 왜 갈랐는지와 지켜야 할 것: [`CLAUDE.md`](CLAUDE.md)
- 조사·판정 기록: [`.claude/_meta/README.md`](.claude/_meta/README.md)

## 설치

```
/plugin marketplace add <이 저장소 경로 또는 URL>
/plugin install pccp@pccp
```

## 구조

```
.claude-plugin/marketplace.json   마켓플레이스 등록 정보
plugins/pccp/                     플러그인 본체 (문서는 영어로 쓴다)
  .claude-plugin/plugin.json
  commands/  agents/  skills/  scripts/  rules/  templates/  fixtures/
CLAUDE.md                         프로젝트 헌장 — 무엇을 만들고 무엇을 안 만드는가
docs/                             기획 재작업 사후분석, 선례 조사
.claude/_meta/                    조사와 판정 기록
```

## 지금 상태

**v0.1.0.** 규칙 실행기와 명령·담당자·지침이 있고, 실제로 폐기됐던 덱 판본으로 한 번 확인했다.
살아 있는 과제로 처음부터 끝까지 돌린 적은 없다. 상세는 [플러그인 README](plugins/pccp/README.md).

**다음 단계**: `/mccp:plan-prd` 로 v0 구현 범위를 확정한다. 착수 자료는
[`.claude/_meta/2026-08-31-pccp-verdict-generation-first.md`](.claude/_meta/2026-08-31-pccp-verdict-generation-first.md)
(§7 착수 순서)와 [`CLAUDE.md`](CLAUDE.md) (§6~7 확정 판정과 사용자 답).
