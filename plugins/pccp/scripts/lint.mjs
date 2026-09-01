#!/usr/bin/env node
// PCCP 규칙 실행기 — 결정적 검사만 한다.
// 같은 입력이면 항상 같은 결과. 의미 판정은 여기 넣지 않는다.
//
//   node scripts/lint.mjs --work <작업폴더> [--stage <단계>] [--json]
//   node scripts/lint.mjs --selftest
//
// exit 0 = 막을 위반 없음 / exit 1 = block 위반 있음 / exit 2 = 실행 실패

import { readFileSync, existsSync } from 'node:fs'
import { join, dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const HERE = dirname(fileURLToPath(import.meta.url))
const RULES_PATH = join(HERE, '..', 'rules', 'rules.json')

const STAGE_ORDER = ['1-제목', '2-구성', '3-한장', '4-전체', '발행']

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
      const v = item?.[rule.check.field]
      const s = typeof v === 'string' ? v.trim() : ''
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
  const v = work[target]
  if (typeof v === 'string') return [[target, v]]
  if (Array.isArray(v)) return v.map((x, i) => [`${target}[${i}]`, typeof x === 'string' ? x : JSON.stringify(x)])
  return []
}

// ---------- 실행 ----------

export function lint(work, rules, stage) {
  const at = STAGE_ORDER.indexOf(stage)
  if (at < 0) throw new Error(`모르는 단계: ${stage}`)
  const overrides = work.rule_overrides || {}
  const results = []

  for (const rule of rules.rules) {
    const level = overrides[rule.id] ?? rule.level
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

  const blocked = results.filter(r => r.level === 'block' && !r.error)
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
    for (const v of r.violations.slice(0, 8)) {
      lines.push(`        - ${v.where}: "${v.found}" ${v.hint ? `→ ${v.hint}` : ''}`)
    }
    if (r.violations.length > 8) lines.push(`        ... 외 ${r.violations.length - 8}건`)
  }
  if (report.results.length === 0) lines.push('  위반 없음')
  return lines.join('\n')
}

// ---------- 자체 점검 ----------

function selftest() {
  const rules = {
    rules: [
      { id: 'T', name: '제목', stage: '1-제목', level: 'warn', message: 'm',
        check: { type: 'forbidden_phrase', target: 'titles', phrases: ['세 가지'] } },
      { id: 'W', name: '근거', stage: '2-구성', level: 'block', message: 'm',
        check: { type: 'required_field', target: 'sections', field: 'why', min_length: 5 } },
      { id: 'C', name: '종결', stage: '발행', level: 'block', message: 'm',
        check: { type: 'closure_reason', target: 'open_issues', allowed: ['해소', '제거', '승인'] } },
    ],
  }
  const A = (cond, msg) => { if (!cond) { console.error('FAIL:', msg); process.exit(1) } }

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
  const styleRules = { rules: [{ id: 'S', name: '문체', stage: '3-한장', level: 'warn', message: 'm',
    check: { type: 'forbidden_phrase', target: 'body', phrases: [] } }] }
  r = lint({ body: '이렇게 합니다' }, styleRules, '3-한장')
  A(r.results.length === 0, '빈 목록이면 아무것도 안 잡는다')
  r = lint({ body: '이렇게 합니다', rule_params: { S: { phrases: ['합니다'] } } }, styleRules, '3-한장')
  A(r.results.length === 1, '과제별 값을 채우면 그때 잡는다')

  console.log('자체 점검 통과')
}

// ---------- 진입 ----------

const argv = process.argv.slice(2)
const arg = k => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : undefined }

if (argv.includes('--selftest')) { selftest(); process.exit(0) }

const workDir = arg('--work')
if (!workDir) {
  console.error('사용법: node scripts/lint.mjs --work <작업폴더> [--stage <단계>] [--json]')
  console.error('        node scripts/lint.mjs --selftest')
  process.exit(2)
}

try {
  const workPath = join(resolve(workDir), 'work.json')
  if (!existsSync(workPath)) { console.error(`work.json 없음: ${workPath}`); process.exit(2) }
  const work = JSON.parse(readFileSync(workPath, 'utf8'))
  const rules = JSON.parse(readFileSync(RULES_PATH, 'utf8'))
  const stage = arg('--stage') || work.stage || '1-제목'
  const report = lint(work, rules, stage)
  console.log(argv.includes('--json') ? JSON.stringify(report, null, 2) : render(report))
  process.exit(report.blocked ? 1 : 0)
} catch (e) {
  console.error(`실행 실패: ${e.message}`)
  process.exit(2)
}
