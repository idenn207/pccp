# Codex 조사 02 — 규칙 스키마·수명과 한국어 검사

**Status**: active
**Date**: 2026-08-28
**Topic**: 실행 가능한 규칙 형식, baseline·suppression·폐기 문법, Windows 한국어 검사 후보

## 범위와 판정 기준

관점 C·D·E를 다룬다. C의 합격선은 엄격하다: **규칙 레코드 1건마다 검사 방법이 필수이고, 최소 하나의 위반 입력을 실제로 잡는 것까지 보장하는가.** 단순 메타데이터 스키마나 빈 callback을 허용하는 API는 합격이 아니다.

## 규칙 스키마 — 기성품 판정

### 결론

조사한 도구 중 `규칙 1건 = 유효한 실행 검사 1건`을 그대로 강제하는 기성 스키마는 확인하지 못했다. 아래 각 행의 인용은 검사 슬롯과 no-op 가능성을 함께 대조한다.

| 도구 | 형식에서 확인한 것 | “어떻게 검사” 필수 강제 판정 | 신뢰도 | 출처·날짜 | 원문 인용 |
|---|---|---|---|---|---|
| Vale | YAML extension point와 타입별 shape가 있으나 컴파일됐어도 아무것도 match하지 않을 수 있다 | **불충족.** 가장 가까운 선언형 후보지만 유효 검사를 보장하지 않는다 | 확인 | [Vale Extensible](https://vale.sh/features/extensible), [Vale CMS](https://vale.sh/cms), unknown | `adds the few that describe its own shape` / `a rule that never fires looks exactly like a rule with nothing to report.` |
| ESLint | `create(context)`가 AST visitor를 반환하지만 빈 callback object도 형식상 가능하다 | 불충족 | 확인 | [ESLint Custom Rules](https://eslint.org/docs/latest/extend/custom-rules), unknown | ``create()`: Returns an object with methods` / `to “visit” nodes` / `return { // callback functions };` |
| ESLint `meta.schema` | rule option을 검증하는 JSON Schema이며 `schema:false` opt-out도 있다 | 불충족. 검사 알고리즘 필드가 아니다 | 확인 | [ESLint Options Schemas](https://eslint.org/docs/latest/extend/custom-rules#options-schemas), unknown | `used by ESLint to validate configuration options` / `opt-out` / `by setting schema: false` |
| ESLint `deprecated`·`replacedBy` | 규칙 수명·대체 관계 메타데이터다 | 불충족. 검사 방법과 무관 | 확인 | [ESLint Rule Deprecation](https://eslint.org/docs/latest/extend/rule-deprecation), unknown | `Every property is optional.` / `You may omit the deprecated property if the rule has not been deprecated.` |
| textlint | default-export 함수가 AST node visitor object를 반환하며 `context.report()`로 문제를 낸다. 공식 옵션 예시는 visitor 없는 함수도 싣는다 | 불충족 | 확인 | [textlint Creating Rules](https://textlint.org/docs/rule/), 2026-08-20 | `properties are equivalent to AST node types from TxtNode` / `export default function (context, options) { console.log(options); }` |
| remark-lint / `unified-lint-rule` | `lintRule(meta, rule)`의 두 번째 인자는 검사 함수지만 공식 예제에 빈 함수가 있다 | **부분 적합.** 함수 슬롯만 강제 | 확인 | [unified-lint-rule API](https://unifiedjs.com/explore/package/unified-lint-rule/), [remark-lint custom rule](https://github.com/remarkjs/remark-lint/blob/main/doc/create-a-custom-rule.md), unknown | ``rule` (`Rule`) — rule` / `lintRule('my-project-name:no-gif-allowed', function () {})` |
| Danger JS | `Dangerfile`은 프로젝트별 자유 JavaScript/TypeScript 규칙 모음이다 | 불충족. 규칙 레코드 스키마가 아니다 | 확인 | [Danger JS](https://danger.systems/js/), unknown | `contains a collection of home-grown rules specific to your project` |
| OPA/Rego | 조건 본문이 정책 로직이 될 수 있으나 body 생략도 정상이다 | 불충족 | 확인 | [OPA Policy Language](https://www.openpolicyagent.org/docs/policy-language), unknown | `key, value, and body are all optional` / `If the body is omitted, it defaults to true.` |
| CUE | `field!: value`로 사용자 스키마의 필수 필드를 만들 수 있다 | 기성품은 아님. 제작 기반으로만 부분 적합 | 부분 | [CUE Structs](https://cuelang.org/docs/tour/types/structs/), 2025-05-23 | `A required field constraint (field!: value) requires that the field be specified` |
| Gherkin/Cucumber | 공식 AST에서 scenario step은 `0..*`; step definition이 없으면 undefined다 | 불충족 | 확인 | [cucumber/gherkin](https://github.com/cucumber/gherkin), [Cucumber API](https://cucumber.io/docs/cucumber/api/), 2026-08-27 | `Step "0..*"` / `can't find a matching step definition, the step gets marked as undefined` |

### 엄격 기준 대조

| 도구 | 검사 구현 슬롯 | 빈/no-op 방지 | 양성·음성 fixture 필수 | 최종 판정 |
|---|---:|---:|---:|---|
| Vale | 있음 | 못 함 | 못 함 | 불충족 |
| ESLint | 있음 | 못 함 | 못 함 | 불충족 |
| textlint | 함수·visitor | 못 함 | 못 함 | 불충족 |
| remark-lint | 함수 | 못 함 | 못 함 | 불충족 |
| Danger | 자유 코드 | 못 함 | 못 함 | 불충족 |
| Rego | 정책 표현식 | body 생략 가능 | 못 함 | 불충족 |
| CUE | 사용자가 설계 가능 | 사용자 스키마에 달림 | 사용자 스키마에 달림 | 기성품 아님 |
| Gherkin | step 문법 | step 0개 가능 | step definition 별도 | 불충족 |

위 판정에서 얻는 적용 범위는 `부분`이다. Vale식 discriminated shape, CUE식 required field, 실행되는 양성·음성 fixture를 조합할 **재료**는 있지만, 그 조합 자체는 기성 선례가 아니다. 아이디어는 04번 문서에만 적는다.

## 규칙 수명·폭발 관리

### baseline·suppression 실물

| 도구 | 확인 사실 | 파일·명령 | 신뢰도 | 출처·날짜 | 원문 인용 |
|---|---|---|---|---|---|
| ESLint | 기존 위반을 별도 파일에 기록하고 새 규칙을 error로 켜 신규 위반에만 적용하는 공식 절차가 있다 | `eslint --suppress-all --fix`; `eslint --suppress-rule <rule-name> --fix`; `eslint-suppressions.json` | 확인 | [ESLint bulk suppressions](https://eslint.org/blog/2025/04/introducing-bulk-suppressions/), 2025-04-04 | `Record existing violations in a separate file` / `Enable the rule as an error. This will now only apply to new code.` |
| ESLint | suppression JSON은 파일·규칙별 위반 개수를 저장한다 | `{"src/file1.js":{"no-undef":{"count":1}}}` | 확인 | 같은 URL, 2025-04-04 | `contains the number of violations for each rule and file.` |
| ESLint | suppression은 줄이 아니라 파일·규칙 단위라 같은 파일의 새 위반과 기존 위반을 안정적으로 구분하지 못한다 | `eslint-suppressions.json` | 확인 | 같은 URL, 2025-04-04 | `tracked per file and rule—not per specific line` / `no reliable way to determine whether the new violations were introduced recently` |
| ESLint | 불필요 suppression을 prune하고 suppression 파일을 저장소에 커밋하는 절차가 있다 | `eslint --prune-suppressions` | 확인 | 같은 URL, 2025-04-04 | `recommended to commit the suppressions file` / `with --prune-suppressions` |
| Ruff | 새 규칙 도입 시 현재 위반에 인라인 suppression을 일괄 삽입할 수 있다 | `ruff check <path> --add-noqa`; `--add-ignore` | 확인 | [Ruff Linter](https://docs.astral.sh/ruff/linter/), unknown | `automatically add suppression comments to all lines that contain violations` / `useful when migrating a new codebase` |
| Ruff | unused suppression을 별도 규칙으로 잡아 자동 삭제할 수 있다 | `ruff check <path> --extend-select RUF100 --fix` | 확인 | 같은 URL, unknown | `RUF100` / `to enforce that your suppressions are “valid”` |
| Semgrep | PR/MR에서 변경 파일만 검사하는 diff-aware scan이 있다 | `SEMGREP_BASELINE_REF="main"`; `semgrep ci` | 확인 | [Semgrep CI](https://docs.semgrep.dev/semgrep-ci/sample-ci-configs), unknown | `scans only changed files in PRs or MRs` |
| Semgrep | 저장소 루트 `.semgrepignore`와 rule ID가 붙은 인라인 suppression을 지원한다 | `.semgrepignore`; `nosemgrep: RULE_ID` | 확인 | [Semgrep ignore](https://docs.semgrep.dev/ignoring-files-folders-code), unknown | ``.semgrepignore` syntax mirrors `.gitignore`` / `for a specific rule` / `nosemgrep: RULE_ID` |
| Stylelint | 파일 ignore와 인라인 disable이 있고 `--` 뒤에 사유를 붙일 수 있다 | `.stylelintignore`; `/* stylelint-disable foo -- Reason */` | 확인 | [Stylelint ignore](https://stylelint.io/user-guide/ignore-code/), unknown | `You may also include a description` / `after two hyphens` |
| Stylelint | 사유 없음·잘못된 범위·불필요·unscoped disable을 별도 설정으로 보고한다 | `reportDescriptionlessDisables`, `reportInvalidScopeDisables`, `reportNeedlessDisables`, `reportUnscopedDisables` | 확인 | [Stylelint configure](https://stylelint.io/user-guide/configure/), unknown | `extra validation for stylelint-disable comments` / `useful and well-documented disables` |
| Vale | 규칙은 YAML 파일이고 `.vale.ini`에서 style 묶음·심각도·개별 비활성화를 지정한다 | `BasedOnStyles`; `MinAlertLevel`; `Brand.Contractions = NO` | 확인 | [Vale Extensible](https://vale.sh/features/extensible), unknown | `rules are just files—a few lines of YAML in a directory` / `Turn one rule off here.` |

### 소급 실패를 줄이는 공식 관행

| 관행 | 신뢰도 | 출처·날짜 | 원문 인용 |
|---|---|---|---|
| 활성 rule set을 명시하고 작은 묶음부터 추가 | 확인 | [Ruff Linter](https://docs.astral.sh/ruff/linter/), unknown | `Prefer lint.select` / `to make your rule set explicit.` / `Start with a small set` / `and add a group at-a-time.` |
| `ALL` 자동 확장은 업그레이드 시 새 규칙을 암묵 활성화하므로 경계 | 확인 | 같은 URL, unknown | `Enabling ALL will implicitly enable new rules whenever you upgrade.` |
| 기존 위반을 baseline으로 동결하고 신규 위반만 차단 | 확인 | [ESLint bulk suppressions](https://eslint.org/blog/2025/04/introducing-bulk-suppressions/), 2025-04-04 | `This will now only apply to new code.` |
| PR 변경분만 차단 | 확인 | [Semgrep CI](https://docs.semgrep.dev/semgrep-ci/sample-ci-configs), unknown | `scan only changes in files when running on a pull request or merge request` |
| suppression 부채를 별도 규칙으로 정리 | 확인 | [Stylelint configure](https://stylelint.io/user-guide/configure/), unknown | `Report stylelint-disable comments that don't match any lints that need to be disabled.` |

### deprecated·replacement·sunset 문법

| 도구 | 확인 문법 | 신뢰도 | 출처·날짜 | 원문 인용 |
|---|---|---|---|---|
| ESLint | `deprecated`는 boolean 또는 `DeprecatedInfo`; `replacedBy`는 그 내부 | 확인 | [ESLint Rule Deprecation](https://eslint.org/docs/latest/extend/rule-deprecation), unknown | ``deprecated` is a boolean or an object` / ``replacedBy` should be defined inside `deprecated`` |
| ESLint | `message`, `url`, `replacedBy`, `deprecatedSince`, `availableUntil`을 둘 수 있다 | 확인 | 같은 URL, unknown | `The special value null means the rule will no longer be changed but will be kept available.` |
| Stylelint | `rule.meta={deprecated:true}`와 `stylelintType:'deprecation'`을 쓴다 | 확인 | [Stylelint rules contributor guide](https://stylelint.io/contributor-guide/rules/), unknown | `rule.meta = { deprecated: true }` / `Set the stylelintType to 'deprecation'.` |
| Semgrep | 구 인라인 suppression `nosem`은 deprecated되고 `nosemgrep`이 현행이다 | 확인 | [Semgrep ignore](https://docs.semgrep.dev/ignoring-files-folders-code), unknown | `Previous annotations` / `such as nosem, are deprecated.` |

## 오탐과 suppression 부채에 대한 실증

| 주장 | 연구 범위 | 신뢰도 | 출처·날짜 | 원문 인용 |
|---|---|---|---|---|
| suppression 수는 시간에 따라 증가하는 경향이 있었다 | Python·Java·JavaScript 프로젝트, 분석기 4종 | 확인 | [Hu et al., FSE 2025](https://software-lab.org/publications/fse2025_suppressions.pdf), 2025-07 | `the number of suppressions in a project tends to continuously increase over time` |
| 조사 suppression 중 `50.8%`는 실제 경고를 억제하지 않았다 | 같은 연구 | 확인 | 같은 출처, 2025-07 | `50.8% of all suppressions do not affect any warning and hence are practically useless` |
| 오탐은 suppression 추가의 가장 흔한 사유였고 `34.4%`였다 | 같은 연구 | 확인 | 같은 출처, 2025-07 | `False positives are the most common reason for using suppressions (34.4% of all cases).` |
| 2026년 산업 연구의 alarm 표본은 오탐 검토의 수동 비용을 보고했다 | 맞춤형 분석기 alarm | 확인 | [Du et al., arXiv:2601.18844](https://arxiv.org/abs/2601.18844), 2026-01-26 | `arXiv:2601.18844` / `433 alarms (328 false positives, 105 true positives)` / `10-20 minutes of manual inspection per alarm` |
| 2025년 공급업체 설문은 오탐을 최대 과제로 꼽은 응답을 보고했으나 원자료를 대조하지 못했다 | 보안·엔지니어링 종사자 자체 조사 | 부분 | [Pynt survey](https://www.pynt.io/blog/shift-left/shift-left-security-survey), 2025-09-15 | `35%` / `cite false positives as their biggest challenge` |

2025-08 이후 “오탐률 상승 때문에 특정 도구를 폐기했다”는 인과·종단 실증은 찾지 못했다. 위 최신 자료는 수동 비용·suppression 증가·alert fatigue까지는 보이나 도구 폐기를 종속변수로 측정하지 않는다.

## 한국어 결정적 검사

### 도구별 확인 사실

| 도구·항목 | 신뢰도 | 사실 | 출처·날짜 | 원문 인용 |
|---|---|---|---|---|
| bareun 공개 가격 | 확인 | Free `₩0`, Standard `₩9,900`, Business `₩49,000`, Enterprise 맞춤 견적 | [bareun product](https://bareun.ai/product), unknown; 확인 2026-08-28 | `Free` / `₩0 / 월` / `Standard` / `₩9,900 / 월` / `Business` / `₩49,000 / 월` / `Enterprise` / `맞춤 견적` |
| bareun 월 어절 한도 | 확인 | Free `50,000`, Standard `500,000`, Business `3,000,000` | 같은 URL, unknown | `월 어절 한도` / `50,000` / `500,000` / `3,000,000` |
| bareun 단기 가격 | 확인 | 공개 Light 사용권은 `200,000`어절 `₩5,000`, 어절당 `0.025원` | 같은 URL, unknown | `Light` / `200,000 어절` / `₩5,000` / `어절당 0.025원` |
| bareun 맞춤법 | 확인 | 기본 클라우드 서비스이며 폐쇄망 설치는 별도 유료 | [bareun quick](https://bareun.ai/docs/quick/), unknown | `맞춤법 검사 서비스는 클라우드에서만 서비스 됩니다.` / `폐쇄망에서` / `별도로 설치` / `이때도 유료입니다.` |
| bareun 형태소 분석기 | 확인 | 무료 설치 범위는 형태소 분석기까지이고 Windows 설치 파일이 공개돼 있다 | 같은 URL, unknown | `무료로 설치 가능한 바른은 형태소 분석기까지만 제공됩니다.` / `bareun-v3.0.0.windows-x86_64.exe` |
| bareun 폐쇄망 라이선스 | 확인 | 상용 라이선스가 필요하며 호스트·기간·최소 버전 제약을 둔다 | [bareun license](https://docs.bareun.ai/manage/license/), unknown | `폐쇄망에서 사용하는 경우라면, 상용 라이선스를 발급 받아야 합니다.` / `실행할 수 있는 호스트 / 사용 가능한 기간 / 실행 가능한 최소 버전` |
| `kiwipiepy` 배포 | 확인 | PyPI `0.23.2`, 2026-06-11, LGPLv3 | [PyPI kiwipiepy](https://pypi.org/project/kiwipiepy/), 2026-06-11 | `Released: Jun 11, 2026` / `GNU Lesser General Public License v3 (LGPLv3)` / `kiwipiepy-0.23.2` |
| `kiwipiepy` Windows wheel | 확인 | CPython 3.9+ Windows x86-64 wheel이 있다 | 같은 URL, 2026-06-11 | `kiwipiepy-0.23.2-cp39-abi3-win_amd64.whl` / `CPython 3.9+, Windows x86-64` |
| `kiwipiepy` 모델 위치 | 부분 | 설치 후 로컬 경로나 `kiwipiepy_model` 패키지에서 읽는다. 원문이 offline을 보장하지는 않는다 | [kiwipiepy source](https://github.com/bab2min/kiwipiepy), unknown | ``model_path`: 형태소 분석 모델이 있는 경로` / `생략시 `kiwipiepy_model` 패키지로부터` |
| KoNLPy Windows 설치 | 확인 | Python/OS bit 일치, Java, `JAVA_HOME`, JPype1이 필요하다 | [KoNLPy install](https://konlpy.org/en/latest/install/), 문서 ©2014–2022 | `Java of version 1.7 or above` / `Set JAVA_HOME.` / `Download and install the JPype1` |
| KoNLPy Mecab | 확인 | Windows 미지원 | 같은 URL | `KoNLPy's Mecab() class is not supported on Windows machines.` |
| KoNLPy 배포 | 확인 | PyPI `0.6.0`, 2022-01-02, GPLv3+ | [PyPI KoNLPy](https://pypi.org/project/konlpy/), 2022-01-02 | `0.6.0 Jan 2, 2022` / `GNU General Public License v3 or later (GPLv3+)` |
| `py-hanspell` 배포 | 확인 | 최신 PyPI 릴리스는 `1.1`, 2015-06-11이다. 최근 생존성을 뜻하지는 않는다 | [PyPI py-hanspell](https://pypi.org/project/py-hanspell/), 2015-06-11 | `Released: Jun 11, 2015` / `1.1 Jun 11, 2015` |
| `py-hanspell` 동작 | 확인 | 검사 시 외부 HTTP GET을 수행한다 | [spell_checker.py](https://github.com/ssut/py-hanspell/blob/master/hanspell/spell_checker.py), unknown | `_agent = requests.Session()` / `r = _agent.get(base_url, params=payload, headers=headers)` |
| `py-hanspell` 라이선스 | 확인 | 배포 메타데이터가 충돌한다 | [PyPI](https://pypi.org/project/py-hanspell/), 2015-06-11; [GitHub](https://github.com/ssut/py-hanspell), unknown | `Freeware (UNKNOWN)` / `MIT license` |
| Python `re` 경계 | 확인 | Unicode `str`의 `\w`는 Unicode 영숫자와 `_`; `\b`는 `\w`·`\W` 경계다 | [Python `re`](https://docs.python.org/3/library/re.html), Python 3.14.7 | `default word characters` / `Unicode alphanumerics and the underscore` / `\b is defined as the boundary between a \w and a \W` |
| 한국어에서 Python `\b` | 부분 | “어절/공백 경계”가 아니라 word-character 경계이므로 접미 표현의 어절 의미를 자동 보장하지 않는다. 한국어 fixture는 실행 못했다 | 같은 URL | `Matches Unicode word characters; this includes all Unicode alphanumeric characters` / `as well as the underscore` |
| Vale 오프라인·Windows | 확인 | 공식 페이지가 둘 다 명시한다 | [Vale](https://vale.sh/), updated 2026-07-24 | `entirely offline` / `Runs everywhere` / `macOS, Windows, and Linux.` |
| Vale 정규식 엔진 | 확인 | Vale v3는 `regexp2.RE2` 모드로 compile한다 | [Vale regex.go](https://github.com/vale-cli/vale/blob/v3/internal/regex/regex.go), unknown | `Compile parses a regular expression in RE2 compatibility mode.` / `regexp2.Compile(expr, regexp2.RE2)` |
| Vale의 한국어 `\b` | 부분 | RE2의 `\b`는 ASCII word boundary이므로 한국어 어절 경계에 안전하다고 볼 수 없다. Vale fixture는 실행 못했다 | [regexp2](https://github.com/dlclark/regexp2), [RE2 syntax](https://github.com/google/re2/blob/main/doc/syntax.txt), unknown | `\w to match the same characters as RE2` / `\b at ASCII word boundary` |

### “인터넷 없이 Windows 훅 안에서 1초 내” 미확인 후보

| 후보 | 오프라인 | Windows | 1초 미만 근거 | 신뢰도 |
|---|---:|---:|---:|---|
| 단순 문자열·정규식 | 가능 | 현재 기계에 Python command 없음 | 실측 없음 | 미확인 |
| Vale | 공식 문구는 있음 | 공식 문구는 있음 | 1회 hook cold/warm 실측 없음 | 미확인 |
| `kiwipiepy` | 로컬 모델 구조만 부분 확인 | wheel 확인 | 실측 없음 | 미확인 |
| KoNLPy Hannanum·Kkma·Komoran·Okt | offline 보장 원문 없음 | 설치 절차 확인 | 현재 Windows 실측 없음 | 미확인 |
| bareun 형태소 분석기 | 폐쇄망 상용 라이선스 조건부 | 설치 파일 확인 | 실측 없음 | 미확인 |
| bareun 맞춤법 on-prem 계약형 | 공개 성능 문구 없음 | 계약형 설치 조건만 확인 | 실측 없음 | 미확인 |

### 판정 기준상 확인된 제외 후보

| 후보 | 실패 조건 | 신뢰도 | 출처·원문 인용 |
|---|---|---|---|
| KoNLPy Mecab | 공식 Windows 미지원 | 확인 | [KoNLPy install](https://konlpy.org/en/latest/install/), 날짜 unknown — `Mecab is not supported on Windows.` |
| bareun 맞춤법 기본형 | cloud API이므로 인터넷 없음 조건 실패 | 확인 | [bareun product](https://bareun.ai/product), 날짜 unknown — `Cloud` / `Korean Spelling Checker` |
| `py-hanspell` | 외부 HTTP GET이므로 offline 조건 실패 | 확인 | [source](https://github.com/ssut/py-hanspell/blob/master/hanspell/spell_checker.py), 날짜 unknown — `requests.get` |

Vale가 공개한 성능 문장은 `GitLab runs 82 rules across all 2,827 pages of its documentation in under twenty seconds.` ([Vale](https://vale.sh/), updated 2026-07-24)뿐이다. 이 수치는 Windows hook 1초 기준의 증거가 아니다.

### 이 기계의 실행기 상태

2026-08-28 `Get-Command python,python3,py,vale,uv` 상당의 반복 확인 결과는 `python NOT_FOUND`, `python3 NOT_FOUND`, `py NOT_FOUND`, `vale NOT_FOUND`, `uv C:\Users\madsc\.local\bin\uv.exe`였다(확인). 따라서 이번 조사에서는 Python·Vale·형태소 분석기의 1초 cold/warm 실측을 실행할 수 없었다.

## 이 조사에서 확인하지 못함

| 항목 | 어디까지 확인했는가 |
|---|---|
| Vale CLI가 `extends`·타입별 operand 누락을 어떤 오류로 거부하는가 | Vale 공식 기능·CMS·check 문서와 소스 검색. 필드별 required schema 원문 미발견 |
| ESLint `create` 자체가 없는 rule module의 정확한 오류 | 공식 Custom Rules 문서에서 구조와 빈 visitor 예시까지 확인 |
| textlint rule이 `undefined`·빈 object를 반환할 때의 런타임 거부 | 공식 visitor 형식과 visitor 없는 옵션 예시까지 확인 |
| CUE의 범용 “lint rule record” 표준 정의 | Language Specification·Structs/Constraints 검색. 직접 만들 수 있음만 확인 |
| Vale의 중앙 baseline 파일 형식과 prune 명령 | `.vale.ini` 개별 rule 비활성화까지 확인. ESLint식 baseline·prune은 발견 못함 |
| Stylelint의 구조화된 `replacedBy`·`deprecatedSince`·`availableUntil` | 공식 deprecation 절은 boolean·경고 문자열까지만 제시 |
| Semgrep rule lifecycle의 표준 `superseded`·`replacedBy` | 공식 ignore·CI·rule 문서에서 1차 문서 미발견 |
| 오탐 때문에 도구를 폐기한 2025-08 이후 종단 실증 | arXiv·2026 산업 연구·2025 FSE·2025 공급업체 설문까지 검색. 이 조사에서 확인하지 못함 |
| `kiwipiepy` Windows hook cold/warm 실행이 1초 미만인가 | PyPI wheel·공식 README·모델 경로까지 확인. 현재 기계에 Python command가 없어 실측 못함 |
| KoNLPy 각 JVM backend의 현재 Windows 11 cold-start | 공식 설치 문서와 과거 benchmark까지 확인. 현재 Windows hook 조건 실측 없음 |
| `py-hanspell`의 현재 Naver endpoint 정상 동작 | PyPI 릴리스 날짜와 현재 source의 HTTP 호출까지 확인. 외부 service 호출은 안 함 |
| Vale의 실제 한국어 `\b` fixture 결과 | Vale source의 RE2 mode와 RE2 ASCII boundary 문서까지 확인. `vale` command 없음 |
| bareun 온프레미스 맞춤법의 가격·1초 성능 | 가격 페이지는 Enterprise 맞춤 견적까지만 공개. 구체 계약가·지연시간 없음 |
