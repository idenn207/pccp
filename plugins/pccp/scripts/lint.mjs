#!/usr/bin/env node
// PCCP 규칙 실행기 — 결정적 검사만 한다.
// 같은 입력이면 항상 같은 결과. 의미 판정은 여기 넣지 않는다.
//
//   node scripts/lint.mjs --work <작업폴더> [--stage <단계>] [--json]
//   node scripts/lint.mjs --selftest
//   node scripts/lint.mjs --hash-plan <파일>
//   node scripts/lint.mjs --work <작업폴더> --check-approval [--json]
//   node scripts/lint.mjs --work <작업폴더> --critiques [--json]      (보고서 — 항상 exit 0)
//
// exit 0 = 막을 위반 없음 / exit 1 = block 위반 있음 / exit 2 = 실행 실패
// --check-approval 은 exit 3 = 승인 없음/무효 를 더 쓴다 (1 은 lint 의 block 이라 안 쓴다)

import { readFileSync, existsSync } from 'node:fs'
import { join, dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createHash } from 'node:crypto'
import { spawnSync } from 'node:child_process'

const HERE = dirname(fileURLToPath(import.meta.url))
const RULES_PATH = join(HERE, '..', 'rules', 'rules.json')

const STAGE_ORDER = ['0-근거', '1-제목', '2-구성', '3-한장', '4-전체', '발행']

// ---------- 단계별 승인이 덮는 필드 ----------
// 자기 단계 산출 + 앞 단계 산출까지이고 뒤 단계는 안 덮는다.
// 전체를 덮으면 4-전체 에서 본문 한 글자를 고칠 때 1-제목 승인까지 죽어, 사람이 절차를 건너뛴다.
//
// grounds 에는 **키를 두지 않는다.** 여섯 행이 전부 참인 플래그는 끌 수 없는 스위치이고
// 틀리게 적힐 수만 있는 자리다. 조건을 지우면 한 행에서 빠뜨리는 실수 자체가 성립하지 않는다.
// grounds 는 stageProjection 이 조건 없이 넣는다.

const SEC_TITLE = ['id', 'title']
const SEC_ORDER = [...SEC_TITLE, 'why', 'depends_on', 'grounds_ref']
const SEC_BODY = [...SEC_ORDER, 'body']

const STAGE_FIELDS = {
  '0-근거': { section: [] },
  '1-제목': { section: SEC_TITLE },
  '2-구성': { section: SEC_ORDER },
  '3-한장': { section: SEC_BODY },
  '4-전체': { section: SEC_BODY },
  '발행': { section: SEC_BODY, open_issues: true },
}

// ---------- 증거 동일성 ----------
// 세 값을 그냥 이어 붙이면 서로 다른 증거가 같은 문자열이 된다.
// {passage,"docs/a",".mdexample"} 와 {passage,"docs/a.md","example"} 가 둘 다
// "passagedocs/a.mdexample" 가 되어 증거 교체 탐지가 무력화된다. 길이 접두를 쓴다.
//
// 없는 필드와 빈 문자열은 둘 다 `0:` 다 — v() 가 String(s ?? "") 를 거치므로
// kind 가 없어도 TypeError 로 죽지 않는다.

const v = s => String(s ?? '')

function norm(e) {
  const o = e && typeof e === 'object' ? e : {}
  const k = v(o.kind)
  const s = v(o.source)
  const t = v(o.text)
  return `${k.length}:${k}|${s.length}:${s}|${t.length}:${t}`
}

// ---------- evidence_ref.source 의 형식 ----------
// **허용목록이다. 차단목록이 아니다.** 절대 경로와 `..` 만 막는 규정은
// URL 스킴(file://·http://)·퍼센트 인코딩(%2F)·Windows ADS(x.json:stream)·
// 후행 점(x.md.)·선행 물결(~/)·역슬래시·제어문자를 하나도 안 막는다.
// 열거로는 끝이 안 나므로 문자셋을 좁힌다 — 아래 문자셋 밖은 전부 위반이다.

const KINDS = new Set(['passage', 'query'])
const SEGMENT = /^[A-Za-z0-9._-]+$/
const QUERY_SOURCE = /^[A-Za-z][A-Za-z0-9_-]*:[A-Za-z0-9._-]+$/

// 저장소 상대 POSIX 경로. 조각마다 검사하므로 빈 조각(docs//x)과 선두 슬래시도 걸린다.
function passageSourceFault(s) {
  if (!s) return 'evidence_ref.source 가 비었다'
  for (const seg of s.split('/')) {
    if (!SEGMENT.test(seg)) return '저장소 상대 POSIX 경로만 쓴다 (허용: A-Z a-z 0-9 . _ - 와 /)'
    if (seg === '.' || seg === '..') return '경로에 . 또는 .. 조각을 쓰지 않는다'
    if (seg.endsWith('.')) return '경로 조각이 점으로 끝나면 안 된다 (Windows 에서 다른 파일로 풀린다)'
  }
  return null
}

// 이름 붙은 데이터소스. `GA4:property-123` 꼴만 통과한다.
function querySourceFault(s) {
  if (!s) return 'evidence_ref.source 가 비었다'
  if (!QUERY_SOURCE.test(s)) return '이름 붙은 데이터소스는 NAME:식별자 꼴이다 (예: GA4:property-123)'
  if (s.slice(s.indexOf(':') + 1).includes('..')) return '식별자에 .. 를 쓰지 않는다'
  if (s.endsWith('.')) return '식별자가 점으로 끝나면 안 된다'
  return null
}

// ---------- 검사 종류 ----------
// 각 검사는 (rule, work) 를 받아 위반 배열을 낸다. 위반 하나 = {where, found, hint}

const CHECKS = {
  // 금칙 표현이 대상 안에 들어 있는가
  forbidden_phrase(rule, work) {
    const phrases = (rule.check.phrases || []).filter(Boolean)
    if (phrases.length === 0) return []
    const out = []
    for (const [where, text] of collectText(work, rule.check.target)) {
      for (const p of phrases) {
        if (text.includes(p)) out.push({ where, found: p, hint: text.slice(0, 60) })
      }
    }
    return out
  },

  // 대상 배열의 각 항목이 지정 항목을 실제로 채웠는가
  required_field(rule, work) {
    const items = work[rule.check.target]
    if (!Array.isArray(items)) return []
    const min = rule.check.min_length ?? 1
    const out = []
    items.forEach((item, i) => {
      const val = item?.[rule.check.field]
      const s = typeof val === 'string' ? val.trim() : ''
      if (s.length < min) {
        out.push({
          where: `${rule.check.target}[${i}] ${item?.title || item?.id || ''}`.trim(),
          found: s.length === 0 ? '(비어 있음)' : `${s.length}자`,
          hint: `${rule.check.field} 를 ${min}자 이상 채운다`,
        })
      }
    })
    return out
  },

  // 참조한 선행 항목이 실제로 존재하는가
  reference_exists(rule, work) {
    const items = work[rule.check.target]
    if (!Array.isArray(items)) return []
    const ids = new Set(items.map(x => x?.id).filter(Boolean))
    const out = []
    items.forEach(item => {
      for (const ref of item?.[rule.check.field] || []) {
        if (!ids.has(ref)) {
          out.push({ where: `${item.id}`, found: ref, hint: '참조 대상이 없다' })
        }
      }
    })
    return out
  },

  // 닫힌 항목이 실제로 닫혔는가 — 표기만 바뀐 것을 잡는다
  closure_reason(rule, work) {
    const items = work[rule.check.target]
    if (!Array.isArray(items)) return []
    const allowed = new Set(rule.check.allowed || [])
    const prev = work._previous?.[rule.check.target] || []
    const prevById = new Map(prev.map(x => [x.id, x]))
    const out = []
    for (const it of items) {
      if (it?.status !== '닫힘') continue
      const kind = it.closure?.kind
      if (!allowed.has(kind)) {
        out.push({ where: it.id, found: kind || '(없음)', hint: `종결 사유는 ${[...allowed].join(' / ')} 중 하나` })
        continue
      }
      if (!String(it.closure?.evidence || '').trim()) {
        out.push({ where: it.id, found: '(증거 없음)', hint: '무엇을 근거로 닫았는지 적는다' })
        continue
      }
      // 표기 변경 판별 — 대상과 판정이 그대로인데 상태만 바뀌었다
      const before = prevById.get(it.id)
      if (before && before.status !== '닫힘') {
        const same =
          (before.target_hash ?? null) === (it.target_hash ?? null) &&
          (before.predicate ?? null) === (it.predicate ?? null)
        if (same && before.target_hash != null) {
          out.push({ where: it.id, found: '표기 변경', hint: '대상과 판정이 그대로인데 상태만 바뀌었다' })
        }
      }
    }
    return out
  },

  // 라벨이 새 증거 없이 올라갔는가 — 그리고 라벨이 증거에 실제로 결속됐는가.
  // 항목마다 세 판정을 **전부** 돌린다. 승격 판정은 _previous 가 있을 때만 볼 수 있지만,
  // 최초 결속과 형식은 _previous 유무와 무관하게 항상 본다 — 승격만 보면 1라운드 항목이
  // `실측 관측` + 빈 증거로 통째로 무검사로 지나간다.
  //
  // `closure_reason` 의 prevById 대조 구조를 미러한다. 비교 연산은 다르다 —
  // 저쪽은 status 전이와 구조 동일성을, 이쪽은 ladder 서열과 norm() 동일성을 본다.
  label_promotion(rule, work) {
    const items = work[rule.check.target]
    if (!Array.isArray(items)) return [] // grounds 키가 없으면 검사 대상이 없다. 사실 0건은 정상이다
    const ladder = Array.isArray(rule.check.ladder) ? rule.check.ladder : []
    const rank = new Map(ladder.map((l, i) => [l, i]))
    const bottom = ladder[0]
    const prev = work._previous?.[rule.check.target]
    const prevById = new Map((Array.isArray(prev) ? prev : []).map(x => [x?.id, x]))
    const out = []

    items.forEach((it, i) => {
      const where = v(it?.id) || `${rule.check.target}[${i}]`
      const label = v(it?.label)

      // 사다리에 없는 라벨 = 위반. 오타로 검사를 우회할 수 없게 한다 (fail-closed).
      // 서열을 모르면 승격 판정 자체가 성립하지 않으므로 여기서 끊는다.
      if (!rank.has(label)) {
        out.push({ where, found: label || '(없음)', hint: `라벨은 ${ladder.join(' < ')} 중 하나` })
        return
      }

      const e = it?.evidence_ref
      const hasRef = e !== null && typeof e === 'object'
      const kind = v(e?.kind)
      const source = v(e?.source)
      const text = v(e?.text)

      // 형식 — evidence_ref 가 **있으면** kind 와 source 를 본다. kind 도 fail-closed 다.
      // 모르는 kind 가 형식 검사를 빠져나가면 절대 경로가 그대로 실려 들어온다.
      //
      // evidence_ref 자체가 없는 것은 형식 위반이 아니라 결속 위반이다 — 사다리 맨 아래
      // (미상)는 아직 아무것도 결속하지 않은 상태이고, 그것은 정상이다. 여기서 형식으로
      // 잡으면 "모른다고 적는 것" 자체가 막혀 사실 0건 허용과 충돌한다.
      if (hasRef) {
        if (!KINDS.has(kind)) {
          out.push({ where, found: kind || '(없음)', hint: 'evidence_ref.kind 는 passage 또는 query' })
        } else {
          const fault = kind === 'passage' ? passageSourceFault(source) : querySourceFault(source)
          if (fault) out.push({ where, found: source || '(없음)', hint: fault })
        }
      }

      // 최초 결속 — 사다리 맨 아래(미상)가 아니면 증거 원문을 요구한다.
      // _previous 유무와 무관하게 항상 본다. 승격만 보면 1라운드 항목이
      // `실측 관측` + 빈 증거로 통째로 무검사로 지나간다.
      if (label !== bottom && !text.trim()) {
        out.push({ where, found: '(증거 없음)', hint: `${label} 은 evidence_ref.text 를 요구한다` })
      }

      // 승격 — 서열이 올라갔는데 증거가 그대로다
      const before = prevById.get(it?.id)
      if (before) {
        const wasLabel = v(before.label)
        const wasRank = rank.has(wasLabel) ? rank.get(wasLabel) : -1
        if (wasRank >= 0 && rank.get(label) > wasRank && norm(e) === norm(before.evidence_ref)) {
          out.push({
            where,
            found: `${wasLabel} → ${label}`,
            hint: '증거가 그대로인데 라벨만 올랐다. 승격하려면 새 증거를 붙인다',
          })
        }
      }
    })
    return out
  },
}

function collectText(work, target) {
  // [where, text] 쌍을 낸다
  if (target === 'titles') {
    const t = work.titles || (work.sections || []).map(s => s?.title).filter(Boolean)
    return t.map((x, i) => [`titles[${i}]`, String(x)])
  }
  if (target === 'body') {
    const b = work.body
    if (typeof b === 'string') return [['body', b]]
    if (Array.isArray(work.sections)) return work.sections.map((s, i) => [`sections[${i}].body`, String(s?.body || '')])
    return []
  }
  const val = work[target]
  if (typeof val === 'string') return [[target, val]]
  if (Array.isArray(val)) return val.map((x, i) => [`${target}[${i}]`, typeof x === 'string' ? x : JSON.stringify(x)])
  return []
}

// ---------- 규칙집 무결성 ----------
// **매 실행마다 확인한다. --selftest 안에만 두면 안 된다.** selftest 는 개발자가
// 부를 때만 돌아서, 승인 뒤에 STAGE_ORDER 와 rules.stages 가 갈라지거나
// blocking_axis 가 엉뚱한 자리에 놓이면 운영 실행이 그것을 못 보고
// **규칙이 안 도는 채로 통과를 보고한다.**
//
// 어기면 던진다 → 진입부가 exit 2 로 죽인다. commands/lint.md 가 이미
// "나가는 값 2 — 실행 실패. 이건 통과가 아니다" 라고 규정해 뒀다.

export function assertRulesSane(rules) {
  const list = Array.isArray(rules?.rules) ? rules.rules : []
  const order = new Set(STAGE_ORDER)

  for (const r of list) {
    // (1) 모든 rule.stage 가 STAGE_ORDER 안에 있다
    if (!order.has(r?.stage)) {
      throw new Error(`규칙집 무결성: ${r?.id ?? '(id없음)'} 의 stage 가 STAGE_ORDER 에 없다 — ${v(r?.stage) || '(없음)'}`)
    }
    // (3) 최상위 blocking_axis 가 없다. 그 자리에 놓이면 override 하한이 조용히 안 걸린다
    if (r && Object.prototype.hasOwnProperty.call(r, 'blocking_axis')) {
      throw new Error(`규칙집 무결성: ${r.id} 의 blocking_axis 가 최상위에 있다. born_from 안이어야 한다`)
    }
    // (4) blocking_axis 규칙은 block 이어야 한다. warn 으로 내리면 하한이 공회전한다 —
    //     하한은 rule.level 을 쓰므로, rule.level 자체가 낮으면 지킬 것이 없다
    if (r?.born_from?.blocking_axis && r.level !== 'block') {
      throw new Error(`규칙집 무결성: ${r.id} 는 3대 차단 축 규칙인데 level 이 ${v(r.level)} 다. block 이어야 한다`)
    }
  }

  // (2) rules.stages 의 키 집합과 STAGE_ORDER 가 같다
  const keys = Object.keys(rules?.stages || {})
  const same = keys.length === STAGE_ORDER.length && keys.every(k => order.has(k))
  if (!same) {
    throw new Error(`규칙집 무결성: rules.stages 키 집합이 STAGE_ORDER 와 다르다 — [${keys.join(', ')}]`)
  }
}

// ---------- 판본 해시 ----------
// Acceptance 체크박스를 채우는 것으로는 해시가 안 바뀌고, 본문을 고치면 바뀐다.
// 치환은 **줄머리에 고정한다** — 전역 치환이면 본문 안의 인라인 `- [x]` 리터럴까지
// 정규화되어, 어떤 본문 편집은 해시를 그대로 두고 지나간다.
// CRLF 도 정규화한다. 체크아웃 방식이 해시를 바꾸면 안 된다.

export function hashPlanText(text) {
  const normalized = String(text)
    .replace(/\r\n/g, '\n')
    .replace(/^([ \t]*[-*][ \t]*\[)x(\])/gm, '$1 $2')
  return createHash('sha256').update(normalized, 'utf8').digest('hex')
}

function hashPlan(file) {
  if (!file) throw new Error('--hash-plan 에 파일 경로가 없다')
  if (!existsSync(file)) throw new Error(`파일 없음: ${file}`)
  return hashPlanText(readFileSync(file, 'utf8'))
}
// ---------- 승인의 판본 결속 ----------
// 승인은 그 시점 산출물 판본에 묶인다. 판본이 바뀌면 승인이 죽는다.
//
// 투영은 **배열**을 낸다 — 문자열 이어붙이기가 아니다. norm() 이 길이 접두로 푼 문제를
// 여기서는 구조로 푼다: JSON.stringify 가 따옴표와 이스케이프로 경계를 만들어서
// ["ab","c"] 와 ["a","bc"] 가 서로 다른 문자열이 된다.

export function stageProjection(work, stage) {
  const f = STAGE_FIELDS[stage]
  if (!f) throw new Error(`모르는 단계: ${stage}`)
  const out = []
  // grounds 는 조건 없이 항상 들어간다 — 근거가 바뀌면 그 라운드의 승인은 전부 죽어야 한다.
  out.push((work.grounds || []).map(g =>
    [g?.id, g?.label, g?.evidence_ref?.kind, g?.evidence_ref?.source, g?.evidence_ref?.text, g?.claim].map(v)))
  // 배열 필드(depends_on·grounds_ref)는 **원문 순서 그대로** — 정렬하면 순서 변경이 안 잡힌다.
  //
  // 덮는 필드가 하나도 없으면(`0-근거`) 절 배열을 **아예 넣지 않는다.** `sections.map(s => [])`
  // 을 넣으면 필드는 안 새도 **절 개수**가 샌다. 그러면 0-근거 승인 뒤 1-제목 에서 제목을 쓰는
  // 것만으로 근거가 한 글자도 안 바뀐 채 승인이 stale 이 된다 — 정상 흐름의 첫 전이가 자기 승인을
  // 죽인다. 빈 배열을 넣어 절 수와 무관한 자리를 만든다.
  out.push(f.section.length
    ? (work.sections || []).map(s => f.section.map(k =>
      Array.isArray(s?.[k]) ? s[k].map(v) : v(s?.[k])))
    : [])
  // open_issues 는 발행 단계에서만 덮는다. 이 줄이 없으면 발행 승인이 open_issues 변경을 못 잡는다.
  if (f.open_issues) out.push((work.open_issues || []).map(o =>
    [o?.id, o?.status, o?.closure?.kind, o?.closure?.evidence, o?.target_hash, o?.predicate].map(v)))
  return out
}

// 단계 이름을 해시 안에 넣는다. `3-한장` 과 `4-전체` 는 덮는 필드가 같아서(SEC_BODY) 투영만으로는
// 두 단계의 해시가 **글자까지 같아진다** — 원장에 같은 값이 두 줄 적히고, 사람이 두 승인을 구별할
// 근거가 없어진다. 단계를 섞으면 각 승인의 해시가 자기 단계까지 함께 가리킨다.
//
// 이것이 두 단계를 갈라 주지는 않는다. `4-전체` 는 `3-한장` 이 안 덮는 것을 여전히 하나도 안 덮고,
// 나머지 절 본문을 채우면 두 승인이 함께 죽는다. **v0 은 그 대가를 그대로 낸다** — 절 단위 결속
// (승인이 어느 절을 덮는지 기록)은 상태를 새로 만드는 일이라 PRD 의 열린 질문으로 올린다.
export function stageArtifactHash(work, stage) {
  return createHash('sha256')
    .update(JSON.stringify([stage, stageProjection(work, stage)]), 'utf8')
    .digest('hex')
}

// 라운드는 정수로 강제한다. work.round 가 "2" 이고 a.round 가 2 면 === 가 거짓이라
// 정상 승인이 통째로 missing 이 된다 — 결속 기제가 타입 하나로 무너진다.
// "2" 를 조용히 2 로 바꾸지 않고 **던진다.** 진입부가 exit 2 로 죽는다.
const asRound = x => {
  if (x === undefined || x === null) return 1
  if (typeof x !== 'number' || !Number.isInteger(x) || x < 1)
    throw new Error(`round 는 1 이상의 정수여야 한다 — ${JSON.stringify(x)}`)
  return x
}

export function checkApprovals(work) {
  const round = asRound(work.round)
  const cur = v(work.stage)
  const at = STAGE_ORDER.indexOf(cur)
  // 모르는 단계는 던진다. slice(0, -1 + 1) 은 빈 배열이라 필수 접두가 사라지고
  // "전부 묶였다" 가 공허하게 참이 된다 — 오타 단계 하나로 검사가 통째로 통과하는 자리다.
  if (at < 0) throw new Error(`모르는 단계: ${cur}`)
  const required = STAGE_ORDER.slice(0, at + 1)

  const mine = (work.approvals || []).filter(a => asRound(a?.round) === round)  // 오른쪽도 asRound
  // 같은 {stage, round} 가 여럿이면 **마지막 것**이 재승인이다.
  const last = new Map()
  for (const a of mine) {
    const stage = v(a?.stage)
    const expected = stageArtifactHash(work, stage)   // 모르는 stage 면 여기서 throw -> exit 2
    // `없으면` 은 falsy 로 정한다. artifact_hash: null / "" 을 적어 넣는 것이
    // unbound 를 빠져나가는 길이 되면 안 된다.
    const state = !a?.artifact_hash ? 'unbound'
      : a.artifact_hash !== expected ? 'stale'
        : 'bound'
    last.set(stage, { stage, round, state, expected, actual: v(a?.artifact_hash) })
  }
  // **승인이 없는 필수 단계는 행이 없는 것이 아니라 missing 행이다.** 있는 승인만 보면
  // 4-전체 승인 하나만 남은 원장이 ok 를 낸다 — 앞 단계가 통째로 사라진 것을 못 본다.
  // expected 를 실어 준다: 첫 승인이 "빈 항목을 쓰고 다시 돌려 해시를 채우는" 두 번 쓰기 없이 끝난다.
  for (const stage of required) {
    if (last.has(stage)) continue
    last.set(stage, { stage, round, state: 'missing', expected: stageArtifactHash(work, stage), actual: '' })
  }
  // 판정 대상은 **필수 접두뿐이다.** `last` 에는 현재 단계보다 뒤 단계의 승인도 들어 있을 수 있고
  // (앞 라운드의 잔재, 손으로 되돌린 stage), 그것까지 세면 `1-제목` 에 서 있는 사람에게 `4-전체`
  // 가 죽었다는 행이 나간다 — 아직 오지도 않은 단계다. 필수 접두를 slice 로 좁혀 놓고 판정은 안
  // 좁히면 그 둘이 어긋난다. required 는 STAGE_ORDER 의 접두라 순서도 그대로다.
  const rows = required.map(s => last.get(s))
  const bad = rows.filter(r => r.state !== 'bound')
  // 우선순위는 사람이 먼저 할 일 순서다: missing > unbound > stale > ok
  const verdict = bad.some(r => r.state === 'missing') ? 'missing'
    : bad.some(r => r.state === 'unbound') ? 'unbound'
      : bad.length ? 'stale'
        : 'ok'
  // **전 단계를 본다.** 현재 단계만 보면 제목을 고치고 마지막 단계만 재승인하는 우회가 열린다.
  return { ok: verdict === 'ok', verdict, round, rows }
}

const APPROVAL_WORD = { bound: '묶임', stale: '판본 바뀜', unbound: '결속 없음', missing: '승인 없음' }

export function renderApprovals(res) {
  const lines = [`라운드 ${res.round} · 판정: ${res.verdict}${res.ok ? '' : ' (넘어가지 않는다)'}`]
  for (const r of res.rows) {
    const head = `  ${r.stage.padEnd(8)} ${APPROVAL_WORD[r.state] || r.state}`
    lines.push(r.state === 'bound' || r.state === 'missing'
      ? head
      : `${head}  기대 ${r.expected.slice(0, 12)} / 실제 ${(r.actual || '(없음)').slice(0, 12)}`)
    if (r.state !== 'bound') {
      lines.push(`           이 단계의 판본 해시: ${r.expected}`)
    }
  }
  return lines.join('\n')
}

// ---------- 원장 무결성 ----------
// **매 실행마다 확인한다** — assertRulesSane 의 형제다. 부르는 자리는 lint() 가 아니라
// main() 이다: lint() 진입부에만 두면 `--check-approval` 이 lint() 에 닿기 전에 판정을
// 끝내므로 그 경로 전체가 강제를 안 밟고, 결함 원장이 승인 판정을 통과하는 창이 열린다.
//
// 라운드 전환이 있었는데(_previous 가 있다) open_issues 가 비어 있지 않고 _previous 에
// open_issues 키가 없으면 던진다 → 진입부가 exit 2 로 죽인다. 그 상태에서는
// closure_reason 의 prevById 가 항상 비어(scripts/lint.mjs 의 closure_reason) 표기 변경
// 판별 가지가 한 번도 안 돈다 — CLOSED-BY-RELABEL 이 **죽은 채로 통과를 보고한다.**
//
// **키 존재만 보면 빈 배열에 뚫린다.** `_previous.open_issues: []` 는 키가 있으므로
// 통과하는데 prevById 는 여전히 비어, 승계를 아예 안 한 것과 결과가 같다. 키를 빠뜨리는
// 실수보다 빈 배열을 쓰는 실수가 흔하다. 그래서 두 번째 가지를 둔다 — 빈 배열인데 지금
// 라운드에 `닫힘` 항목이 있으면 던진다.
//
// 그 가지는 "이번 라운드에 만들어서 이번 라운드에 닫은 항목" 도 같이 문다. **의도한
// 것이다** — open_issues 는 라운드를 넘긴 미해결 항목을 적는 자리다. 한 라운드 안에서
// 나고 닫힌 것은 애초에 여기 들어오지 않는다. 오탐이 아니라 다른 위반이다.
//
// critiques 는 append-only 다(README 의 칸 표). _previous 로 옮기면 --critiques 가
// `지적 0건` 을 찍고, 그것은 진짜 0건과 구분되지 않는다 — open_issues 와 같은 종류의
// 조용한 소실이므로 같은 자리에서 막는다.
//
// 규칙 파이프라인 밖이라 rule_overrides 로 끌 수 없다.

export function assertLedgerSane(work) {
  const prev = work?._previous
  if (!prev || typeof prev !== 'object') return          // 1라운드 원장 — 전환 자체가 없다
  const has = k => Object.prototype.hasOwnProperty.call(prev, k)

  if (has('critiques')) {
    throw new Error(
      '원장 무결성: _previous 에 critiques 가 있다. critiques 는 append-only 라 라운드 전환에서 ' +
        '옮기지 않는다. 옮기면 --critiques 가 "지적 0건" 을 찍고 그것은 진짜 0건과 구분되지 ' +
        '않는다. _previous.critiques 를 지우고 항목을 work.critiques 로 되돌린다',
    )
  }

  const open = Array.isArray(work.open_issues) ? work.open_issues : []
  if (open.length === 0) return                          // 승계할 미해결 항목이 없다
  if (!has('open_issues')) {
    throw new Error(
      '원장 무결성: _previous 에 open_issues 가 없다. 라운드 전환이 open_issues 를 승계하지 ' +
        '않았고, 그러면 CLOSED-BY-RELABEL 의 표기 변경 판별이 안 돈다. ' +
        '/pccp:ground 를 다시 돌려 라운드를 넘긴다',
    )
  }

  const carried = Array.isArray(prev.open_issues) ? prev.open_issues : []
  if (carried.length > 0) return
  const closed = open.filter(o => o?.status === '닫힘').map(o => v(o?.id) || '(id 없음)')
  if (closed.length === 0) return
  throw new Error(
    `원장 무결성: _previous.open_issues 가 비었는데 닫힌 항목이 있다 (${closed.join(', ')}). ` +
      '직전 라운드 기록이 없으면 CLOSED-BY-RELABEL 의 표기 변경 판별이 그 항목을 못 본다. ' +
      '승계를 빠뜨렸으면 /pccp:ground 를 다시 돌리고, 이번 라운드에 만들어 이번 라운드에 닫은 ' +
      '항목이면 open_issues 에서 뺀다 — 라운드를 안 넘긴 것은 미해결 항목이 아니다',
  )
}

// ---------- 지적 원장 보고서 ----------
// **보고서다. 종료 코드로 판정하지 않는다** — 항상 exit 0 이고 rules.json 에 규칙을
// 더하지 않는다. 3대 차단 축은 셋뿐이고 "지적 재발" 은 그 셋이 아니다. 여기서 하는
// 일은 표시(flag)뿐이다 — 막으면 지적을 적는 비용이 올라가고, 그러면 이 원장이 빈다.
//
// 세는 축은 **라운드**다. 같은 유형이 서로 다른 두 라운드에 걸리면 재발이고,
// 같은 라운드에 두 번이면 재발이 아니다.

const CRITIQUE_BY = new Set(['사용자', '자기관측'])
const CRITIQUE_DISPOSITION = ['열림', '고침', '규칙됨', '반려']

// quote 는 자유 텍스트라 **검증하지 않는다.** 다만 이 파일은 커밋되고 다른 기계에서
// 읽히므로 절대 경로가 섞인 것은 표시한다 — 드라이브 문자 / 역슬래시 / 선두 슬래시.
const BACKSLASH = String.fromCharCode(92)

// 앞자리는 공백뿐 아니라 괄호·따옴표까지 센다. 공백만 보면 `(C:/Users/me/x.md)` 가
// 그대로 빠져나간다. 다만 **아무 글자나 허용하지는 않는다** — `[^A-Za-z0-9]` 로 넓히면
// `열림/open` 같은 한글 인접 슬래시가 전부 오탐이 된다.
function quoteHasAbsPath(q) {
  const s = v(q)
  if (s.includes(BACKSLASH)) return true                        // 역슬래시 = Windows 경로 꼴
  if (/(^|[\s(\[{"'<])[A-Za-z]:[/]/.test(s)) return true        // 드라이브 문자 + 슬래시
  return /(^|[\s(\[{"'<])[/][A-Za-z0-9._-]/.test(s)             // 선두 슬래시 경로
}

// 라운드 키. `1` 과 `"1"` 이 서로 다른 원소로 들어가면 한 번 나온 지적이 재발로 보이고,
// 그 수가 곧 block 승격 근거다(/pccp:learn). asRound 를 쓰지 않는 이유는 이 보고서가
// **던지면 안 되기 때문**이다 — 대신 정규화하고 round-not-integer 로 표시한다.
const roundKey = r => (typeof r === 'number' ? r : /^-?\d+$/.test(v(r)) ? Number(r) : v(r))

export function checkCritiques(work) {
  const raw = Array.isArray(work?.critiques) ? work.critiques : []
  // 항목이 객체가 아니면 조용히 뺀다. 보고서는 깨진 입력에서도 결과를 내야 한다.
  // **원본 인덱스를 같이 들고 다닌다** — 필터 뒤 인덱스로 `critiques[i]` 를 적으면
  // 앞에 깨진 항목이 하나만 있어도 사람이 파일에서 다른 줄을 열게 된다.
  const items = raw.map((c, i) => [c, i]).filter(([c]) => c && typeof c === 'object')

  const byType = new Map()
  const dispositions = Object.fromEntries(CRITIQUE_DISPOSITION.map(d => [d, 0]))
  const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k)
  const flags = []
  const idCount = new Map()
  let by_user = 0
  let by_self = 0
  let backfilled = 0

  items.forEach(([c, i]) => {
    const id = v(c.id) || `critiques[${i}]`
    idCount.set(id, (idCount.get(id) || 0) + 1)
    const by = v(c.by)
    const disposition = v(c.disposition)
    const type = v(c.type)

    if (by === '사용자') by_user++
    else if (by === '자기관측') by_self++
    if (c.backfilled === true) backfilled++
    if (has(dispositions, disposition)) dispositions[disposition]++

    if (!byType.has(type)) byType.set(type, { type, rounds: new Set(), count: 0, by_user: 0 })
    const t = byType.get(type)
    t.count++
    if (by === '사용자') t.by_user++
    if (c.round !== undefined && c.round !== null) t.rounds.add(roundKey(c.round))

    // 표시 6종. 한 항목이 같은 종류를 두 번 물지 않는다 — 종류별 id 대조가 흐려진다.
    if (c.round !== undefined && c.round !== null && !Number.isInteger(c.round)) {
      flags.push({ id, kind: 'round-not-integer',
        detail: `round=${JSON.stringify(c.round)} — 정수여야 한다. 재발 판정이 이 값으로 센다` })
    }
    if (disposition === '규칙됨' && !c.rule_id) {
      flags.push({ id, kind: 'rule-id-missing', detail: 'disposition 이 규칙됨 인데 rule_id 가 비었다' })
    }
    if (c.source) {
      // **경로 검증기는 여기 하나뿐이다.** passageSourceFault 를 그대로 재사용한다 —
      // 새 검증기를 쓰면 두 벌이 갈라진다.
      const fault = passageSourceFault(v(c.source))
      if (fault) flags.push({ id, kind: 'source-fault', detail: fault })
    }
    if (quoteHasAbsPath(c.quote)) {
      flags.push({ id, kind: 'quote-abs-path',
        detail: 'quote 에 절대 경로 꼴이 있다. 원장은 커밋되고 다른 기계에서 읽힌다' })
    }
    if (!CRITIQUE_BY.has(by) || !has(dispositions, disposition)) {
      flags.push({ id, kind: 'enum-out-of-range',
        detail: `by="${by}" disposition="${disposition}" — by 는 ${[...CRITIQUE_BY].join('/')}, ` +
          `disposition 은 ${CRITIQUE_DISPOSITION.join('/')} 중 하나` })
    }
  })

  // 중복 id 는 **항목마다가 아니라 id 마다 한 건** 표시한다. 항목마다 내면 같은 문구가
  // 같은 id 로 두 줄 찍히고, 표시를 보고 원장을 고치려는 사람이 어느 항목인지 못 가른다.
  for (const [id, n] of idCount) {
    if (n > 1) flags.push({ id, kind: 'duplicate-id', detail: `같은 id 가 ${n}번 나온다` })
  }

  const types = [...byType.values()].map(t => {
    const rounds = [...t.rounds].sort((a, b) => (a > b ? 1 : a < b ? -1 : 0))
    return { type: t.type, rounds, count: t.count, recurring: rounds.length >= 2, by_user: t.by_user }
  })

  return { total: items.length, by_user, by_self, backfilled, types, dispositions, flags }
}

export function renderCritiques(res) {
  // 사실 0건은 정상이다. 이 문구는 **못 읽었다** 와 갈리는 유일한 표지이므로 고정한다.
  if (res.total === 0) return '지적 0건'
  const lines = [`지적 ${res.total}건 — 사용자 ${res.by_user} · 자기관측 ${res.by_self} · 소급 ${res.backfilled}`]
  // 전체 유형을 항상 같이 찍는다. 새 지적을 적는 사람 눈앞에 기존 유형이 보여야
  // 같은 결함이 다른 이름으로 갈리지 않는다.
  lines.push('  유형 (새 지적을 적기 전에 이 목록을 먼저 본다)')
  for (const t of res.types) {
    lines.push(`    ${t.recurring ? '[재발]' : '      '} ${t.type || '(유형 없음)'}` +
      ` — 라운드 ${t.rounds.join(', ') || '(없음)'} · ${t.count}건 (사용자 ${t.by_user})`)
  }
  lines.push(`  처분: ${Object.entries(res.dispositions).map(([k, n]) => `${k} ${n}`).join(' · ')}`)
  if (res.flags.length === 0) lines.push('  표시 0건')
  else {
    lines.push(`  표시 ${res.flags.length}건 (막지 않는다 — 사람이 원장을 고친다)`)
    for (const f of res.flags) lines.push(`    - ${f.id} ${f.kind}: ${f.detail}`)
  }
  return lines.join('\n')
}

// ---------- 실행 ----------

export function lint(work, rules, stage) {
  assertRulesSane(rules)
  const at = STAGE_ORDER.indexOf(stage)
  if (at < 0) throw new Error(`모르는 단계: ${stage}`)
  const overrides = work.rule_overrides || {}
  const results = []

  for (const rule of rules.rules) {
    // 3대 차단 축 규칙은 rule_overrides 를 무시한다. 무시했다는 사실을 알린다 —
    // 조용히 무시하면 그것도 거짓말이다.
    const asked = overrides[rule.id]
    let level = rule.level
    if (asked !== undefined && asked !== null) {
      if (rule.born_from?.blocking_axis) {
        if (asked !== rule.level) {
          console.error(
            `[pccp] ${rule.id} 는 3대 차단 축 규칙(${rule.born_from.blocking_axis})이라 ` +
              `rule_overrides 의 "${asked}" 를 무시하고 "${rule.level}" 로 돈다`,
          )
        }
      } else {
        level = asked
      }
    }
    if (level === 'off') continue
    // 규칙은 자기 단계부터 그 뒤 모든 단계에서 돈다 — 이것이 "언제 도는가" 의 답이다
    if (STAGE_ORDER.indexOf(rule.stage) > at) continue
    if (rule.applies_to && work.kind && !rule.applies_to.includes(work.kind)) continue

    const fn = CHECKS[rule.check?.type]
    if (!fn) { results.push({ id: rule.id, level, error: `모르는 검사 종류: ${rule.check?.type}` }); continue }

    // 이 과제에서 채워 넣은 값이 있으면 규칙에 얹는다 (문체처럼 고정값 없는 규칙)
    const filled = work.rule_params?.[rule.id]
    const effective = filled ? { ...rule, check: { ...rule.check, ...filled } } : rule

    const violations = fn(effective, work)
    if (violations.length) {
      results.push({ id: rule.id, name: rule.name, level, stage: rule.stage, message: rule.message, violations })
    }
  }

  // **error 를 빼지 않는다.** 뺐을 때 검사 종류 오타 하나로 block 규칙이 조용히
  // 통과했다 — 3대 차단 축이 그렇게 무력화된다.
  const blocked = results.filter(r => r.level === 'block')
  return { stage, ran_at: stage, results, blocked: blocked.length > 0, counts: {
    block: blocked.length,
    warn: results.filter(r => r.level === 'warn').length,
  } }
}

function render(report) {
  const lines = []
  lines.push(`단계: ${report.stage}   막힘: ${report.counts.block}건   알림: ${report.counts.warn}건`)
  for (const r of report.results) {
    if (r.error) { lines.push(`  [!] ${r.id} — ${r.error}`); continue }
    const mark = r.level === 'block' ? '막음' : '알림'
    lines.push(`  [${mark}] ${r.id} · ${r.name} (${r.stage} 부터)`)
    lines.push(`        ${r.message}`)
    for (const v2 of r.violations.slice(0, 8)) {
      lines.push(`        - ${v2.where}: "${v2.found}" ${v2.hint ? `→ ${v2.hint}` : ''}`)
    }
    if (r.violations.length > 8) lines.push(`        ... 외 ${r.violations.length - 8}건`)
  }
  if (report.results.length === 0) lines.push('  위반 없음')
  return lines.join('\n')
}

// ---------- 자체 점검 ----------

function selftest() {
  // 규칙 뭉치는 **완전한 형태**로 만든다. stages 매니페스트가 없으면
  // lint() 진입부의 assertRulesSane 이 첫 호출에서 죽는다.
  const STAGES = Object.fromEntries(STAGE_ORDER.map(s => [s, '']))
  const AXIS = { event: 'selftest', quote: '-', source: 'selftest', date: '2026-09-02', blocking_axis: '라운드 간 근거 소실' }
  const LADDER = ['미상', '가정', '추론', '보고된 진술', '문서화된 규칙', '실측 관측']

  const rules = {
    stages: STAGES,
    rules: [
      { id: 'T', name: '제목', stage: '1-제목', level: 'warn', message: 'm',
        check: { type: 'forbidden_phrase', target: 'titles', phrases: ['세 가지'] } },
      { id: 'W', name: '근거', stage: '2-구성', level: 'block', message: 'm',
        check: { type: 'required_field', target: 'sections', field: 'why', min_length: 5 } },
      { id: 'C', name: '종결', stage: '발행', level: 'block', message: 'm',
        check: { type: 'closure_reason', target: 'open_issues', allowed: ['해소', '제거', '승인'] } },
    ],
  }
  let N = 0
  const A = (cond, msg) => {
    N++
    if (!cond) { console.error('FAIL:', msg); process.exit(1) }
    const m = /^\[([A-Za-z0-9]+)\]/.exec(msg)
    if (m) console.log(`  [${m[1]}] 통과`)
  }
  const throws = fn => { try { fn(); return null } catch (e) { return e } }

  // 1단계에서는 제목 규칙만 돈다. 2단계 규칙은 아직 안 돈다
  let r = lint({ titles: ['세 가지 원인'], sections: [{ id: 's1', title: 'x' }] }, rules, '1-제목')
  A(r.results.length === 1 && r.results[0].id === 'T', '1단계에서 제목 규칙만 돌아야 한다')
  A(r.blocked === false, '알림 수준은 막지 않는다')

  // 2단계에서는 제목 규칙도 계속 돈다 + 근거 규칙이 추가된다
  r = lint({ titles: ['세 가지 원인'], sections: [{ id: 's1', title: 'x', why: '' }] }, rules, '2-구성')
  A(r.results.length === 2, '뒤 단계에서는 앞 단계 규칙도 계속 돈다')
  A(r.blocked === true, '근거 미기입은 막아야 한다')

  // 근거를 채우면 통과
  r = lint({ titles: ['원인'], sections: [{ id: 's1', title: 'x', why: '청중의 첫 반론에 답한다' }] }, rules, '2-구성')
  A(r.results.length === 0, '채우면 위반 없음')

  // 표기 변경 판별 — 대상과 판정이 그대로인데 상태만 바뀌면 막는다
  const issue = { id: 'q1', status: '닫힘', target_hash: 'abc', predicate: 'p', closure: { kind: '해소', evidence: '확인함' } }
  r = lint({
    open_issues: [issue],
    _previous: { open_issues: [{ id: 'q1', status: '열림', target_hash: 'abc', predicate: 'p' }] },
  }, rules, '발행')
  A(r.blocked === true && r.results[0].violations[0].found === '표기 변경', '표기 변경을 잡아야 한다')

  // 실제로 대상이 바뀌었으면 통과
  r = lint({
    open_issues: [{ ...issue, target_hash: 'def' }],
    _previous: { open_issues: [{ id: 'q1', status: '열림', target_hash: 'abc', predicate: 'p' }] },
  }, rules, '발행')
  A(r.results.length === 0, '대상이 실제로 바뀌었으면 통과')

  // 이 과제에서 문체를 정하면 빈 규칙이 살아난다
  const styleRules = { stages: STAGES, rules: [{ id: 'S', name: '문체', stage: '3-한장', level: 'warn', message: 'm',
    check: { type: 'forbidden_phrase', target: 'body', phrases: [] } }] }
  r = lint({ body: '이렇게 합니다' }, styleRules, '3-한장')
  A(r.results.length === 0, '빈 목록이면 아무것도 안 잡는다')
  r = lint({ body: '이렇게 합니다', rule_params: { S: { phrases: ['합니다'] } } }, styleRules, '3-한장')
  A(r.results.length === 1, '과제별 값을 채우면 그때 잡는다')

  // ---------- Task 2: 실행기의 fail-open 2건 ----------

  // [T2a] 미지 검사 종류 + block 이 blocked 로 세어진다.
  //       blocked 집계가 error 항목을 제외하던 동안은 검사 종류 오타 하나로 block 규칙이
  //       조용히 통과했다. Validation 0 이 그 제외 조건의 부재를 소스에서 확인한다.
  const unknownRules = { stages: STAGES, rules: [
    { id: 'U', name: '미지', stage: '1-제목', level: 'block', message: 'm', check: { type: '존재하지-않는-검사' } },
  ] }
  r = lint({ titles: ['x'] }, unknownRules, '1-제목')
  A(r.blocked === true && r.counts.block === 1, '[T2a] 미지 검사 종류 + block 은 blocked 여야 한다')

  // [T2b] born_from.blocking_axis 규칙은 off override 를 무시한다.
  const axisRules = { stages: STAGES, rules: [
    { id: 'AX', name: '축', stage: '1-제목', level: 'block', message: 'm', born_from: AXIS,
      check: { type: 'forbidden_phrase', target: 'titles', phrases: ['금칙'] } },
  ] }
  r = lint({ titles: ['금칙 표현'], rule_overrides: { AX: 'off' } }, axisRules, '1-제목')
  A(r.blocked === true, '[T2b] blocking_axis 규칙은 off override 를 무시하고 여전히 막는다')

  // [T2c] 단계 집합 불일치를 assertRulesSane 이 던진다.
  A(throws(() => assertRulesSane({ stages: { '1-제목': '' }, rules: [] })) !== null,
    '[T2c] rules.stages 키 집합이 STAGE_ORDER 와 다르면 던진다')

  // [T2d] 최상위 blocking_axis 를 assertRulesSane 이 던진다.
  A(throws(() => assertRulesSane({ stages: STAGES, rules: [
      { id: 'BAD', stage: '1-제목', level: 'block', blocking_axis: '라운드 간 근거 소실', check: { type: 'forbidden_phrase' } },
    ] })) !== null, '[T2d] 최상위 blocking_axis 는 던진다')

  // [T2e] --hash-plan 은 [x]↔[ ] 차이에는 같은 값을, 본문 한 글자 차이에는 다른 값을 낸다.
  const planA = '# t\n- [ ] 하나\n- [ ] 둘\n본문\n'
  const planB = '# t\n- [x] 하나\n- [x] 둘\n본문\n'
  const planC = '# t\n- [ ] 하나\n- [ ] 둘\n본문!\n'
  A(hashPlanText(planA) === hashPlanText(planB) &&
    hashPlanText(planA) !== hashPlanText(planC) &&
    hashPlanText(planA) === hashPlanText(planA.replace(/\n/g, '\r\n')),
    '[T2e] 체크박스는 해시를 안 바꾸고 본문은 바꾼다 (CRLF 무관)')

  // ---------- Task 3: label_promotion ----------

  const gRules = { stages: STAGES, rules: [
    { id: 'GP', name: '승격', stage: '0-근거', level: 'block', message: 'm', born_from: AXIS,
      check: { type: 'label_promotion', target: 'grounds', ladder: LADDER } },
  ] }
  const ev = (kind, source, text) => ({ kind, source, text })
  const g = (id, label, e) => ({ id, claim: `${id} 의 주장`, label, evidence_ref: e })
  const run = (grounds, prevGrounds) =>
    lint(prevGrounds === undefined ? { grounds } : { grounds, _previous: { grounds: prevGrounds } }, gRules, '0-근거')

  const docEv = ev('passage', 'docs/policy/coupon-issue.md', '쿠폰은 발급 시점에 소진 예약된다')

  // (1) 승격 + 증거 동일 = 위반
  A(run([g('g1', '실측 관측', docEv)], [g('g1', '가정', docEv)]).blocked === true,
    '[GP1] 증거가 그대로인데 라벨만 올라가면 막는다')

  // (2) 승격 + 증거 교체 = 통과
  A(run([g('g1', '실측 관측', ev('passage', 'docs/policy/coupon-issue.md', '2026-08 로그상 2,430건이 막혔다'))],
        [g('g1', '가정', docEv)]).results.length === 0,
    '[GP2] 증거를 교체한 승격은 통과한다')

  // (3) 강등 = 통과
  A(run([g('g1', '가정', docEv)], [g('g1', '실측 관측', docEv)]).results.length === 0,
    '[GP3] 강등은 막지 않는다')

  // (4) _previous 없음 + 증거 있음 = 통과
  A(run([g('g1', '문서화된 규칙', docEv)]).results.length === 0,
    '[GP4] 첫 라운드에 증거가 붙어 있으면 통과한다')

  // (5) _previous 없음 + 실측 관측 + 빈 증거 = 위반
  A(run([g('g1', '실측 관측', ev('passage', 'docs/policy/coupon-issue.md', ''))]).blocked === true,
    '[GP5] 최초 결속에서 빈 증거는 막는다')

  // (6) ladder 에 없는 라벨 = 위반
  A(run([g('g1', '대충 추측', docEv)]).blocked === true,
    '[GP6] 사다리에 없는 라벨은 막는다')

  // (7) 충돌쌍 — 길이 접두가 없으면 두 증거가 같은 문자열이 되어 거짓 위반이 난다
  A(run([g('g1', '실측 관측', ev('passage', 'docs/a.md', 'example'))],
        [g('g1', '가정', ev('passage', 'docs/a', '.mdexample'))]).results.length === 0,
    '[GP7] 충돌쌍은 서로 다른 증거로 판정된다')

  // (8) passage 에 절대 경로·.. = 위반
  A(run([g('g1', '문서화된 규칙', ev('passage', 'C:\\Users\\x\\a.md', 'x'))]).blocked === true &&
    run([g('g2', '문서화된 규칙', ev('passage', '../a.md', 'x'))]).blocked === true,
    '[GP8] passage 의 절대 경로와 .. 는 막는다')

  // (9) query 의 정상 형태 = 통과
  A(run([g('g1', '실측 관측', ev('query', 'GA4:property-123', 'event_name=coupon_issue 주간 고유 사용자'))]).results.length === 0,
    '[GP9] 이름 붙은 데이터소스는 통과한다')

  // (10) query 에도 경로 주입이 막힌다
  A(run([g('g1', '실측 관측', ev('query', 'GA4:../../etc/passwd', 'x'))]).blocked === true,
    '[GP10] query 의 경로 주입도 막는다')

  // (11) 미지의 kind = 위반. 모르는 kind 가 형식 검사를 빠져나가면 안 된다
  A(run([g('g1', '실측 관측', ev('webhook', 'https://x/y', 'x'))]).blocked === true,
    '[GP11] 모르는 kind 는 막는다')

  // (12) 없는 필드는 0: 로 직렬화된다. TypeError 로 죽지 않는다
  A(norm({}) === '0:|0:|0:' && norm(undefined) === '0:|0:|0:' &&
    norm({ kind: null, source: undefined, text: 'x' }) === '0:|0:|1:x',
    '[GP12] evidence_ref 의 없는 필드는 0: 로 직렬화된다')

  // 사다리 맨 아래는 아직 아무것도 결속하지 않은 상태다. evidence_ref 가 통째로 없어도
  // 정상이다 — "모른다고 적는 것" 을 형식으로 막으면 사실 0건 허용과 충돌한다.
  A(run([{ id: 'g1', claim: '활동 FC 수의 상한', label: '미상' }]).results.length === 0,
    '미상 은 evidence_ref 없이도 통과한다')
  A(run([{ id: 'g1', claim: 'x', label: '미상', evidence_ref: ev('webhook', 'https://x/y', 'x') }]).blocked === true,
    '미상 이라도 evidence_ref 가 있으면 형식은 본다')

  // ---------- Task 5: 실제 규칙집의 정적 무결성 ----------

  const live = JSON.parse(readFileSync(RULES_PATH, 'utf8'))
  assertRulesSane(live)
  const noBirth = live.rules.filter(x => !x.born_from || !x.retire_when).map(x => x.id)
  A(noBirth.length === 0, `모든 규칙에 born_from 과 retire_when 이 있어야 한다 — 빠진 것: ${noBirth.join(', ')}`)
  const needAxis = live.rules
    .filter(x => x.level === 'block' && (x.hits ?? 0) < 2 && !x.born_from?.blocking_axis)
    .map(x => x.id)
  A(needAxis.length === 0,
    `hits<2 인 block 규칙은 born_from.blocking_axis 로 예외를 남겨야 한다 — 빠진 것: ${needAxis.join(', ')}`)


  // ---------- 승인의 판본 결속 [AP1]~[AP13] ----------
  // 표본은 매번 새로 만든다. 앞 케이스가 고친 것이 뒤 케이스로 새면 무엇이 참인지 알 수 없다.
  const W = () => ({
    round: 1, stage: '2-구성',
    grounds: [
      { id: 'g1', label: '실측 관측', claim: '발급 실패가 전체의 12%',
        evidence_ref: { kind: 'passage', source: 'docs/a.md', text: '원문 한 줄' } },
      { id: 'g2', label: '가정', claim: '사용자는 재시도한다',
        evidence_ref: { kind: 'query', source: 'GA4:p-1', text: '질의 한 줄' } },
    ],
    sections: [
      { id: 's1', title: '제목1', why: '첫 반론에 답한다', depends_on: [], grounds_ref: ['g1'], body: '' },
      { id: 's2', title: '제목2', why: '두 번째 반론', depends_on: ['s1'], grounds_ref: [], body: '' },
    ],
    open_issues: [], approvals: [],
  })
  const DEAD = '0'.repeat(64)
  const bindAll = w => {
    w.approvals = STAGE_ORDER.slice(0, STAGE_ORDER.indexOf(w.stage) + 1).map(s => ({
      stage: s, round: w.round, at: '2026-09-02', artifact_hash: stageArtifactHash(w, s), note: 'selftest',
    }))
    return w
  }

  A(throws(() => stageProjection(W(), '없는단계')) !== null,
    '[AP1] stageProjection 이 모르는 단계에 throw 한다')

  const gexp = JSON.stringify(W().grounds.map(g =>
    [g.id, g.label, g.evidence_ref.kind, g.evidence_ref.source, g.evidence_ref.text, g.claim]))
  A(STAGE_ORDER.every(s => JSON.stringify(stageProjection(W(), s)[0]) === gexp),
    '[AP2] 여섯 단계 전부에서 첫 원소가 grounds 투영이다 (조건 없이 들어간다)')

  // 필드 목록과 **순서**를 값으로 못박는다. 구현을 되읽지 않는다.
  A(JSON.stringify(stageProjection(W(), '1-제목')[1][0]) === JSON.stringify(['s1', '제목1']) &&
    JSON.stringify(stageProjection(W(), '2-구성')[1][1]) === JSON.stringify(['s2', '제목2', '두 번째 반론', ['s1'], []]),
    '[AP3] section 투영이 STAGE_FIELDS[stage].section 의 필드만, 그 순서로 담는다')

  const wNull = W(); wNull.sections[0].why = null; delete wNull.sections[1].why
  const wBlank = W(); wBlank.sections[0].why = ''; wBlank.sections[1].why = ''
  A(stageArtifactHash(wNull, '2-구성') === stageArtifactHash(wBlank, '2-구성'),
    '[AP4] null·undefined·누락 필드가 v() 를 거쳐 전부 "" 로 같아진다')

  A(stageArtifactHash(W(), '2-구성') === stageArtifactHash(W(), '2-구성'),
    '[AP5] 같은 입력이면 같은 해시다 (결정성)')

  const wAbC = W(); wAbC.sections[0].depends_on = ['ab', 'c']
  const wABc = W(); wABc.sections[0].depends_on = ['a', 'bc']
  A(stageArtifactHash(wAbC, '2-구성') !== stageArtifactHash(wABc, '2-구성'),
    '[AP6] ["ab","c"] 와 ["a","bc"] 가 서로 다른 해시다 (이어붙이기 충돌 없음)')

  const wBody = W(); wBody.sections[0].body = '3-한장 에서 채운 본문'
  A(stageArtifactHash(wBody, '1-제목') === stageArtifactHash(W(), '1-제목') &&
    stageArtifactHash(wBody, '3-한장') !== stageArtifactHash(W(), '3-한장'),
    '[AP7] body 를 채워도 1-제목 해시가 그대로다 (뒤 단계 필드 제외)')

  const wMiss = W(); wMiss.stage = '1-제목'
  wMiss.approvals = [{ stage: '0-근거', round: 1, artifact_hash: stageArtifactHash(wMiss, '0-근거') }]
  A(checkApprovals(wMiss).verdict === 'missing',
    '[AP8] 현재 단계 승인이 없으면 missing')

  const wUnb = W(); wUnb.stage = '0-근거'
  wUnb.approvals = [{ stage: '0-근거', round: 1 }]
  A(checkApprovals(wUnb).verdict === 'unbound',
    '[AP9] artifact_hash 가 없으면 unbound')

  const wSt = W(); wSt.stage = '0-근거'
  wSt.approvals = [{ stage: '0-근거', round: 1, artifact_hash: DEAD }]
  A(checkApprovals(wSt).verdict === 'stale',
    '[AP10] 해시가 다르면 stale')

  const wPrev = bindAll(W())                       // 0-근거·1-제목·2-구성 전부 묶임
  wPrev.approvals[1].artifact_hash = DEAD          // 앞 단계 하나만 죽인다
  const rPrev = checkApprovals(wPrev)
  A(rPrev.ok === false && rPrev.verdict === 'stale' &&
    rPrev.rows.find(r => r.stage === '2-구성').state === 'bound',
    '[AP11] 앞 단계가 stale 이면 현재 단계가 bound 여도 ok 가 거짓이다')

  const wDup = bindAll(W())
  const okBefore = checkApprovals(wDup).ok
  wDup.approvals.push({ stage: '2-구성', round: 1, artifact_hash: DEAD, note: '재승인(깨진 해시)' })
  A(okBefore === true && checkApprovals(wDup).verdict === 'stale',
    '[AP12] 같은 {stage, round} 가 여럿이면 마지막 것을 본다 (재승인)')

  const wRoundL = W(); wRoundL.round = '1'                       // 왼쪽
  const wRoundR = bindAll(W()); wRoundR.approvals[0].round = '1' // 오른쪽
  A(throws(() => checkApprovals(wRoundL)) !== null && throws(() => checkApprovals(wRoundR)) !== null,
    '[AP13] round 가 정수가 아니면 throw 한다 ("2" 를 조용히 2 로 바꾸지 않는다)')

  // 필수 접두 완결성 — 앞 단계 승인이 **아예 없는** 것도 통과가 아니다.
  // 있는 승인만 보면 4-전체 한 줄만 남은 원장이 ok 를 낸다.
  const wOnlyLast = W(); wOnlyLast.stage = '4-전체'
  wOnlyLast.approvals = [{ stage: '4-전체', round: 1, artifact_hash: stageArtifactHash(wOnlyLast, '4-전체') }]
  A(checkApprovals(wOnlyLast).verdict === 'missing',
    '앞 단계 승인이 없으면 현재 단계가 묶여 있어도 missing 이다')

  const wBadStage = W(); wBadStage.stage = '없는단계'
  A(throws(() => checkApprovals(wBadStage)) !== null,
    '모르는 현재 단계는 필수 접두를 비우지 않고 throw 한다')

  // 합성 행이 expected 를 싣는다 — 첫 승인이 두 번 쓰기 없이 한 번에 끝난다.
  const wFirst = W(); wFirst.stage = '0-근거'; wFirst.approvals = []
  const rFirst = checkApprovals(wFirst)
  A(rFirst.rows.length === 1 && rFirst.rows[0].state === 'missing' &&
    rFirst.rows[0].expected === stageArtifactHash(wFirst, '0-근거'),
    '승인이 없는 단계도 expected 를 실은 행을 낸다')

  const wPub = W(); wPub.stage = '발행'
  const wPub2 = W(); wPub2.stage = '발행'; wPub2.open_issues = [{ id: 'q1', status: '열림' }]
  A(stageArtifactHash(wPub, '발행') !== stageArtifactHash(wPub2, '발행') &&
    stageArtifactHash(wPub, '4-전체') === stageArtifactHash(wPub2, '4-전체'),
    'open_issues 는 발행 해시만 바꾸고 4-전체 해시는 안 바꾼다')

  // [AP7] 은 body 축만 봤다. 절이 **늘어나는** 축은 안 봤고, 그 축으로 0-근거 가 샜다.
  const wNoSec = W(); wNoSec.sections = []
  const wOneSec = W(); wOneSec.sections = [W().sections[0]]
  A(stageArtifactHash(wNoSec, '0-근거') === stageArtifactHash(W(), '0-근거') &&
    stageArtifactHash(wOneSec, '0-근거') === stageArtifactHash(W(), '0-근거') &&
    stageArtifactHash(wOneSec, '1-제목') !== stageArtifactHash(W(), '1-제목'),
    '[AP14] 절을 더하거나 빼도 0-근거 해시가 그대로다 (절 개수가 안 샌다)')

  const wStg = W(); wStg.sections[0].body = 'x'; wStg.sections[1].body = 'y'
  A(stageArtifactHash(wStg, '3-한장') !== stageArtifactHash(wStg, '4-전체') &&
    JSON.stringify(stageProjection(wStg, '3-한장')) === JSON.stringify(stageProjection(wStg, '4-전체')),
    '[AP15] 덮는 필드가 같은 3-한장·4-전체 도 해시는 다르다 (단계가 해시에 들어간다)')

  // 뒤 단계 승인은 판정에 안 든다. 필수 접두를 좁혀 놓고 판정을 안 좁히면 그 둘이 어긋난다.
  const wFuture = W(); wFuture.stage = '1-제목'
  wFuture.approvals = [
    { stage: '0-근거', round: 1, artifact_hash: stageArtifactHash(wFuture, '0-근거') },
    { stage: '1-제목', round: 1, artifact_hash: stageArtifactHash(wFuture, '1-제목') },
    { stage: '4-전체', round: 1, artifact_hash: DEAD },
  ]
  const rFuture = checkApprovals(wFuture)
  A(rFuture.ok === true && rFuture.rows.length === 2 &&
    rFuture.rows.every(r => r.stage !== '4-전체'),
    '[AP16] 현재 단계보다 뒤 단계의 죽은 승인은 판정에 안 든다')

  // ---------- 지적 원장 / 원장 무결성 ----------
  // [CR1]·[CR1b]·[CR6]·[CR8] 은 표본 파일을 쓰지 않는다 — 표본 파일로 만들 수 없는 상태
  // (키 자체의 부재, 항목이 객체가 아님)를 보기 때문이다. 나머지 넷은 표본을 쓴다.

  // [CR1] 강제 — 라운드 전환이 있었고(_previous) open_issues 가 비어 있지 않은데
  //       _previous.open_issues 가 없으면 던진다. Task 2 의 이관 지시를 되돌리면
  //       실제 원장이 이 경로로 죽는다. 조용히 통과하지 않는다.
  const unsane = {
    stage: '0-근거', round: 2, grounds: [], sections: [], approvals: [],
    open_issues: [{ id: 'q1', status: '열림', target_hash: 't-abc', predicate: 'p' }],
    _previous: { grounds: [] },
  }
  const eUnsane = throws(() => assertLedgerSane(unsane))
  A(eUnsane !== null && /_previous 에 open_issues 가 없다/.test(eUnsane.message),
    '[CR1] 이관이 안 된 원장에서 assertLedgerSane 이 던진다')

  // [CR1b] 결함 상태의 **증상** — 같은 입력을 closure_reason 에만 넣으면 위반이 0건이다.
  //        G2 가 실재했다는 증거를 값으로 남긴다. [CR1] 이 강제라면 이것은 진단이다.
  const symptom = {
    ...unsane,
    open_issues: [{ id: 'q1', status: '닫힘', target_hash: 't-abc', predicate: 'p',
      closure: { kind: '해소', evidence: '라벨을 바꿔 적었다' } }],
  }
  A(CHECKS.closure_reason(rules.rules[2], symptom).length === 0,
    '[CR1b] 승계가 없으면 표기 변경이 0건으로 보인다 — 규칙이 죽은 채로 통과를 보고한다')

  // [CR2] 승계가 있으면 표기 변경을 잡고, 강제는 안 죽인다
  const FIX = (n) => JSON.parse(readFileSync(join(HERE, '..', 'fixtures', n, 'work.json'), 'utf8'))
  const relabel = FIX('relabel-across-round')
  A(throws(() => assertLedgerSane(relabel)) === null, '[CR2] 승계된 원장은 강제를 통과한다')
  A(CHECKS.closure_reason(rules.rules[2], relabel).some(x => x.found === '표기 변경'),
    '[CR2] 승계가 있으면 표기 변경을 잡는다')

  // [CR3] 같은 type × 서로 다른 두 라운드 = 재발. 라운드 1과 3이라 **떨어져** 있다 —
  //       critiques 를 _previous 로 이관했다면 못 보는 경우다 (D1 이 append-only 인 이유).
  const cr = checkCritiques(FIX('critique-recurrence'))
  const recurring = cr.types.filter(t => t.recurring)
  A(recurring.length === 1 && recurring[0].type === '제목이 추상적' &&
    JSON.stringify(recurring[0].rounds) === '[1,3]',
    '[CR3] 같은 유형이 라운드 1과 3에 걸리면 재발이다')
  A(cr.total === 4 && cr.types.length === 3, '[CR3] 항목 4건 · 고유 유형 3개')

  // [CR4] 같은 type 이 같은 라운드에 두 번이면 재발이 아니다 — 세는 축은 라운드다
  const sameRound = checkCritiques({ critiques: [
    { id: 'a', round: 1, by: '사용자', type: 'X', disposition: '열림' },
    { id: 'b', round: 1, by: '사용자', type: 'X', disposition: '열림' },
  ] })
  A(sameRound.types.length === 1 && sameRound.types[0].count === 2 &&
    sameRound.types[0].recurring === false,
    '[CR4] 같은 라운드에 두 번은 재발이 아니다')

  // [CR5] 자기관측은 by_user 에서 빠지고 by_self 로 센다. 같이 세면 지표 분모가 부푼다.
  A(cr.by_user === 3 && cr.by_self === 1 && cr.backfilled === 1,
    '[CR5] 자기관측과 소급은 따로 센다')

  // [CR6] 깨진 입력에서도 결과를 낸다 — 보고서는 판정이 아니다
  A(throws(() => checkCritiques({})) === null && checkCritiques({}).total === 0,
    '[CR6] critiques 키가 없어도 결과를 낸다')
  A(checkCritiques({ critiques: [] }).total === 0, '[CR6] 빈 배열은 0건이다')
  A(checkCritiques({ critiques: ['x', null, 3,
    { id: 'ok', round: 1, by: '사용자', type: 'T', disposition: '열림' }] }).total === 1,
    '[CR6] 객체가 아닌 항목은 조용히 빠진다')
  A(renderCritiques(checkCritiques({})) === '지적 0건',
    '[CR6] 사실 0건은 "지적 0건" 으로 찍는다 — 못 읽음과 갈리는 유일한 표지다')

  // [CR1c] 강제 — **빈 승계**. 키만 보면 `_previous.open_issues: []` 가 통과하는데
  //        prevById 는 여전히 비어 승계를 안 한 것과 결과가 같다. 표본은 relabel 과
  //        내용이 같고 그 한 칸만 다르다 — 그래서 이 케이스만으로 가지가 갈린다.
  const emptyCarry = FIX('ledger-empty-carry')
  const eEmpty = throws(() => assertLedgerSane(emptyCarry))
  A(eEmpty !== null && /_previous\.open_issues 가 비었는데 닫힌 항목이 있다/.test(eEmpty.message),
    '[CR1c] 빈 배열 승계 + 닫힌 항목이면 던진다')
  A(CHECKS.closure_reason(rules.rules[2], emptyCarry).length === 0,
    '[CR1c] 그 원장을 closure_reason 에만 넣으면 0건이다 — 강제가 없으면 그대로 통과한다')

  // [CR1d] 강제 — critiques 는 append-only 라 _previous 로 옮기면 던진다. 옮겨진 원장은
  //        --critiques 가 "지적 0건" 을 찍고, 그것은 진짜 0건과 구분되지 않는다.
  const movedCritiques = throws(() => assertLedgerSane({
    open_issues: [], critiques: [], _previous: { critiques: [{ id: 'c1' }] },
  }))
  A(movedCritiques !== null && /_previous 에 critiques 가 있다/.test(movedCritiques.message),
    '[CR1d] critiques 를 _previous 로 옮기면 던진다')

  // [CR7] 표시 6종이 전부 뜬다. 표본이 종류당 한 항목을 들고 있으므로 어느 종류가
  //       빠졌는지 id 로 바로 갈린다. duplicate-id 만 id 하나에 두 항목이 걸리므로
  //       id 가 아니라 `id:kind` 쌍으로 대조한다.
  const fl = checkCritiques(FIX('critique-flags'))
  const pairs = fl.flags.map(f => `${f.id}:${f.kind}`).sort().join(' ')
  A(fl.flags.length === 6 && pairs ===
    ['f1:rule-id-missing', 'f2:source-fault', 'f3:quote-abs-path', 'f4:enum-out-of-range',
      'f5:duplicate-id', 'f5:round-not-integer'].sort().join(' '),
    `[CR7] 표시 6종이 뜬다 — ${pairs}`)
  // 중복 id 는 **id 마다 한 건**이다. 항목마다 내면 같은 문구가 두 줄 찍혀 못 가른다.
  A(fl.flags.filter(f => f.kind === 'duplicate-id').length === 1,
    '[CR7] 중복 id 표시는 항목 수가 아니라 id 수만큼 뜬다')
  // 괄호에 싸인 절대 경로도 문다. 공백만 앵커로 쓰면 이것이 그대로 빠져나간다.
  A(fl.flags.some(f => f.id === 'f3' && f.kind === 'quote-abs-path'),
    '[CR7] `(C:/...)` 처럼 괄호에 싸인 절대 경로도 문다')

  // [CR7b] round 는 정규화해서 센다 — `1` 과 `"1"` 이 갈리면 한 번 나온 지적이 재발로
  //        보이고, 그 수가 곧 block 승격 근거다. 정규화하되 표시는 남긴다.
  const mixedRound = checkCritiques({ critiques: [
    { id: 'a', round: 1, by: '사용자', type: 'X', disposition: '열림' },
    { id: 'b', round: '1', by: '사용자', type: 'X', disposition: '열림' },
  ] })
  A(mixedRound.types[0].recurring === false &&
    JSON.stringify(mixedRound.types[0].rounds) === '[1]',
    '[CR7b] round 1 과 "1" 은 같은 라운드다 — 재발이 아니다')
  A(mixedRound.flags.length === 1 && mixedRound.flags[0].kind === 'round-not-integer',
    '[CR7b] 정규화는 조용히 하지 않는다 — round-not-integer 로 표시한다')

  // [CR7c] flag 의 id 대체값은 **원본 인덱스**다. 필터 뒤 인덱스를 쓰면 앞에 깨진 항목이
  //        하나만 있어도 사람이 파일에서 다른 줄을 연다.
  const shifted = checkCritiques({ critiques: [null, null,
    { round: 1, by: '사용자', type: 'T', disposition: '보류' }] })
  A(shifted.flags.length === 1 && shifted.flags[0].id === 'critiques[2]',
    '[CR7c] id 가 없는 항목의 대체값은 원본 인덱스다')

  // [CR8] **비발화 경계** — 셋 다 던지지 않는다. 오탐이 나면 사람이 이 강제를 끈다.
  A(throws(() => assertLedgerSane({ open_issues: [{ id: 'q1' }] })) === null,
    '[CR8] _previous 가 없는 1라운드 원장은 안 문다')
  A(throws(() => assertLedgerSane({ open_issues: [], _previous: { grounds: [] } })) === null,
    '[CR8] open_issues 가 비면 안 문다')
  A(throws(() => assertLedgerSane({
    open_issues: [{ id: 'q1', status: '열림' }], _previous: { open_issues: [] },
  })) === null,
    '[CR8] 빈 승계라도 닫힌 항목이 없으면 안 문다 — 판정 못 할 항목이 없다')
  A(throws(() => assertLedgerSane({
    open_issues: [{ id: 'q2', status: '닫힘' }],
    _previous: { open_issues: [{ id: 'q1', status: '열림' }] },
  })) === null,
    '[CR8] 승계가 비어 있지 않으면 id 가 안 맞아도 안 문다 — 복사는 돌았다')

  // [CR9] **배치.** 검사 대상이 main() 의 분기 순서이지 함수의 반환값이 아니므로,
  //       이 케이스만 CLI 를 자식 프로세스로 띄워 종료 코드를 본다.
  //       --check-approval 이 3 이면 강제가 lint() 안에 있다는 뜻이다.
  const SELF = fileURLToPath(import.meta.url)
  const UNSANE_DIR = join(HERE, '..', 'fixtures', 'ledger-unsane')
  // timeout 을 준다 — 자식이 걸리면 selftest 가 무한 대기하고, 그러면 CI 에서 이 파일이
  // "느린 검사" 가 아니라 "안 끝나는 검사" 가 된다. 걸리면 status 가 null 이라 assert 가 문다.
  const runCli = (extra) =>
    spawnSync(process.execPath, [SELF, '--work', UNSANE_DIR, ...extra],
      { encoding: 'utf8', timeout: 30000 }).status
  A(runCli(['--check-approval']) === 2,
    '[CR9] 결함 원장의 --check-approval 은 2 다 (3 이면 강제가 lint() 안에 있다)')
  A(runCli(['--critiques']) === 0,
    '[CR9] 결함 원장의 --critiques 는 0 이다 (강제보다 앞이다)')

  // [CR9b] 빈 승계도 CLI 에서 죽는다. 이 표본은 relabel 과 내용이 같으므로, 강제가 없으면
  //        exit 0 이 나온다 — 0 과 2 의 차이가 곧 이 가지의 유무다.
  const EMPTY_DIR = join(HERE, '..', 'fixtures', 'ledger-empty-carry')
  A(spawnSync(process.execPath, [SELF, '--work', EMPTY_DIR, '--stage', '발행'],
    { encoding: 'utf8', timeout: 30000 }).status === 2,
    '[CR9b] 빈 승계 원장의 lint 는 2 다 (0 이면 표기 변경이 그대로 통과한다)')

  // ---------- 지적 원장 표본 파일 ----------
  // AP17 과 같은 이유다 — 표본은 저장소에 있는데 아무도 안 돌리면 없는 것과 같다.
  for (const [dir, want] of [
    ['critique-recurrence', 4], ['critique-flags', 6],
    ['relabel-across-round', 0], ['ledger-unsane', 0], ['ledger-empty-carry', 0],
  ]) {
    const p = join(HERE, '..', 'fixtures', dir, 'work.json')
    A(existsSync(p), `[CRFIX:${dir}] 표본이 있다 — ${p}`)
    A(checkCritiques(JSON.parse(readFileSync(p, 'utf8'))).total === want,
      `[CRFIX:${dir}] 표본의 지적 수가 ${want} 다`)
  }

  // ---------- 표본 파일 ----------
  // 표본은 저장소에 있는데 아무도 안 돌리면 없는 것과 같다. 여기서 돌려야 표본이 산다.
  for (const [dir, want] of [['approval-bound', 'ok'], ['approval-stale', 'stale'], ['approval-unbound', 'unbound']]) {
    const p = join(HERE, '..', 'fixtures', dir, 'work.json')
    A(existsSync(p), `[AP17:${dir}] 표본이 있다 — ${p}`)
    A(checkApprovals(JSON.parse(readFileSync(p, 'utf8'))).verdict === want,
      `[AP17:${dir}] 표본 판정이 ${want} 다`)
  }
  console.log(`자체 점검 통과 (${N}건)`)
}

// ---------- 진입 ----------
// **직접 실행일 때만 돈다.** import 로 불렸을 때 이 블록이 그대로 돌면, 인자가 없으니
// 사용법을 찍고 exit 2 로 죽는다 — `lint`·`assertRulesSane` 를 밖에서 불러 확인하는 검증이
// 함수를 만져 보지도 못하고 종료된다. 검사기를 외부에서 검증할 수 있게 두는 것이 export 의
// 목적이므로, 그 목적을 진입부가 깨지 않게 한다.

function main() {
  const argv = process.argv.slice(2)
  const arg = k => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : undefined }

  if (argv.includes('--selftest')) { selftest(); process.exit(0) }

  if (argv.includes('--hash-plan')) {
    try {
      console.log(hashPlan(arg('--hash-plan')))
      process.exit(0)
    } catch (e) {
      console.error(`실행 실패: ${e.message}`)
      process.exit(2)
    }
  }

  const workDir = arg('--work')
  if (!workDir) {
    console.error('사용법: node scripts/lint.mjs --work <작업폴더> [--stage <단계>] [--json]')
    console.error('        node scripts/lint.mjs --selftest')
    console.error('        node scripts/lint.mjs --hash-plan <파일>')
    console.error('        node scripts/lint.mjs --work <작업폴더> --check-approval [--json]')
    console.error('        node scripts/lint.mjs --work <작업폴더> --critiques [--json]')
    process.exit(2)
  }

  const workPath = join(resolve(workDir), 'work.json')

  // **보고서는 강제보다 앞이다.** 뒤에 두면 결함 원장에서 --critiques 가 exit 2 로 죽는데,
  // 원장이 망가졌을 때야말로 지적 이력을 읽어야 하는 순간이다. 그리고 **공용 parse 를 쓰지
  // 않는다** — 공용 parse 는 바깥 catch 로 흘러 exit 2 가 되고, 그러면 work.json 이 깨진
  // 순간 '항상 0' 계약이 깨진다. 어떤 예외든 stderr 로 찍고 exit 0 하되, **그 사실을
  // stdout 에 문구로 못박는다** — 조용한 0 은 '지적 0건' 과 구분되지 않고, 그 구분이
  // 안 되면 보고서가 거짓말한다.
  //
  // **catch 는 두 개다.** 하나로 묶으면 checkCritiques 나 renderCritiques 의 버그까지
  // "원장을 읽지 못했다" 로 찍혀, 원인이 원장이 아닌데 원장 탓으로 보고한다.
  if (argv.includes('--critiques')) {
    let work
    try {
      work = JSON.parse(readFileSync(workPath, 'utf8'))
    } catch (e) {
      console.error(`실행 실패: ${e.message}`)
      console.log(`원장을 읽지 못했다: ${e.message}`)
      process.exit(0)
    }
    try {
      const res = checkCritiques(work)
      console.log(argv.includes('--json') ? JSON.stringify(res, null, 2) : renderCritiques(res))
    } catch (e) {
      console.error(`실행 실패: ${e.message}`)
      console.log(`원장은 읽었으나 보고서를 못 만들었다 (검사기 결함): ${e.message}`)
    }
    process.exit(0)
  }

  try {
    if (!existsSync(workPath)) { console.error(`work.json 없음: ${workPath}`); process.exit(2) }
    const work = JSON.parse(readFileSync(workPath, 'utf8'))
    // 원장 무결성은 승인 판정보다 **앞**이다. lint() 안에 두면 --check-approval 이
    // lint() 에 닿기 전에 끝나 그 경로가 강제를 안 밟는다.
    assertLedgerSane(work)
    // 승인 판정은 규칙 파이프라인 **밖**이다 — rule_overrides 로 끌 수 없고, 종료 코드가 곧 판정이다.
    // exit 3 을 쓴다. 1 은 lint 의 block 이라, 호출자가 "규칙에 막혔다" 와 "승인이 무효다" 를
    // 종료 코드만으로 갈라야 한다.
    if (argv.includes('--check-approval')) {
      // `--stage` 를 조용히 무시하지 않는다. 승인 판정은 `work.stage` 하나만 본다 — 필수 접두가
      // 거기서 나오기 때문이다. 둘을 같이 준 사람은 stage 를 골랐다고 믿고 있고, 무시하면 그가
      // 안 본 단계의 판정을 봤다고 착각한다.
      if (arg('--stage')) {
        console.error('--check-approval 은 --stage 를 받지 않는다. 판정 단계는 work.json 의 stage 다')
        process.exit(2)
      }
      const res = checkApprovals(work)
      console.log(argv.includes('--json') ? JSON.stringify(res, null, 2) : renderApprovals(res))
      process.exit(res.ok ? 0 : 3)
    }
    const rules = JSON.parse(readFileSync(RULES_PATH, 'utf8'))
    const stage = arg('--stage') || work.stage || '1-제목'
    const report = lint(work, rules, stage)
    console.log(argv.includes('--json') ? JSON.stringify(report, null, 2) : render(report))
    process.exit(report.blocked ? 1 : 0)
  } catch (e) {
    console.error(`실행 실패: ${e.message}`)
    process.exit(2)
  }
}

const invokedPath = process.argv[1] ? resolve(process.argv[1]) : ''
if (invokedPath === fileURLToPath(import.meta.url)) main()
