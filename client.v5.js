/* 上下文进化 · Web client for DSH. The host owns all data and logic; this file only renders and calls the same-origin route. */
window.__ModuleLoader__.load({
  id: '@local/dsh-ai-growth',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const { useCallback, useEffect, useMemo, useRef, useState } = React
    const PANEL_ID = 'dsh-ai-growth'
    const API = 'api/dsh-ai-growth'
    const NS = 'dsh-ai-growth'
    // DSH's global SVG rules can stretch bare icons to their container. Inline dimensions win over those rules.
    // Icons are rendered as h(Icon.lock, 13): React passes the number as props, so accept both that and {size}.
    const svg = (size, children, extra) => { const px = typeof size === 'number' ? size : (Number(size && size.size) || 20); return h('svg', Object.assign({ width: px, height: px, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': 'true', style: { width: px + 'px', height: px + 'px', flex: 'none', display: 'inline-block' } }, extra || {}), children) }
    const Icon = {
      sprout: (s) => svg(s, [h('path', { key: 'a', d: 'M12 22v-7' }), h('path', { key: 'b', d: 'M7 15c-3 0-5-2-5-5 0-1.8 1-3.3 2.5-4C5 5 6 4 6 3c1.8 0 3.4.7 4.5 2 1.1-1.3 2.7-2 4.5-2 0 1 1 2 1.5 3C18 6.7 19 8.2 19 10c0 3-2 5-5 5' }), h('path', { key: 'c', d: 'M12 15c0-3 2-5 5-5' }), h('path', { key: 'd', d: 'M12 15c0-2-1.5-4-4-4' })]),
      power: (s) => svg(s, [h('path', { key: 'a', d: 'M12 2v10' }), h('path', { key: 'b', d: 'M18.4 6.6a9 9 0 1 1-12.77.04' })]),
      copy: (s) => svg(s, [h('rect', { key: 'a', x: 9, y: 9, width: 11, height: 11, rx: 2 }), h('path', { key: 'b', d: 'M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1' })]),
      download: (s) => svg(s, [h('path', { key: 'a', d: 'M12 3v12' }), h('path', { key: 'b', d: 'm7 10 5 5 5-5' }), h('path', { key: 'c', d: 'M4 21h16' })]),
      edit: (s) => svg(s, [h('path', { key: 'a', d: 'M12 20h9' }), h('path', { key: 'b', d: 'M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z' })]),
      eye: (s) => svg(s, [h('path', { key: 'a', d: 'M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z' }), h('circle', { key: 'b', cx: 12, cy: 12, r: 3 })]),
      refresh: (s) => svg(s, [h('path', { key: 'a', d: 'M21 12a9 9 0 0 1-15 6.7L3 16' }), h('path', { key: 'b', d: 'M3 12a9 9 0 0 1 15-6.7L21 8' }), h('path', { key: 'c', d: 'M21 3v5h-5' }), h('path', { key: 'd', d: 'M3 21v-5h5' })]),
      save: (s) => svg(s, [h('path', { key: 'a', d: 'M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2Z' }), h('path', { key: 'b', d: 'M7 3v6h9V3' }), h('path', { key: 'c', d: 'M7 21v-7h10v7' })]),
      lock: (s) => svg(s, [h('rect', { key: 'a', x: 4, y: 11, width: 16, height: 10, rx: 2 }), h('path', { key: 'b', d: 'M8 11V7a4 4 0 0 1 8 0v4' })]),
      spark: (s) => svg(s, [h('path', { key: 'a', d: 'm12 3 2.1 5.9L20 11l-5.9 2.1L12 19l-2.1-5.9L4 11l5.9-2.1Z' }), h('path', { key: 'b', d: 'M19 3v4M21 5h-4' })]),
      check: (s) => svg(s, [h('path', { key: 'a', d: 'm4 12 5 5L20 6' })]),
      arrow: (s) => svg(s, [h('path', { key: 'a', d: 'M5 12h14M13 6l6 6-6 6' })]),
      clock: (s) => svg(s, [h('circle', { key: 'a', cx: 12, cy: 12, r: 9 }), h('path', { key: 'b', d: 'M12 7v5l3 2' })]),
      info: (s) => svg(s, [h('circle', { key: 'a', cx: 12, cy: 12, r: 9 }), h('path', { key: 'b', d: 'M12 11v6M12 7.5v.01' })]),
    }
    const TABS = [
      { id: 'todo', no: '01', label: '待办清单', hint: '现在最该做的事' },
      { id: 'rules', no: '02', label: '对话规则', hint: 'AI 与我的协作约定' },
      { id: 'memory', no: '03', label: '对话记忆', hint: '聊过、装过、不能动' },
      { id: 'experience', no: '04', label: '对话经验', hint: '越用越懂你' },
      { id: 'sync', no: '05', label: '同步经验', hint: '把其他 Agent 接进来' },
    ]
    const DOC_IDS = ['rules', 'memory', 'experience', 'todo']
    const FEEDBACK_OPTIONS = [
      { kind: 'confirmed', label: '仍有效', help: '我已核实，从现在起重新计算时效；仍可被未来证据更新' },
      { kind: 'wrong', label: '记错了', help: '这条事实不准确；不再用于检索、画像和自动归纳（原文仅留作本地审计）' },
      { kind: 'outdated', label: '已过时', help: '以前成立，现在变了；不再当作现状' },
      { kind: 'forbidden', label: '以后别用', help: '不要主动提起或用于自动归纳；原文保留在本机供审计' },
    ]
    const FEEDBACK_LABEL = Object.fromEntries(FEEDBACK_OPTIONS.map(x => [x.kind, x.label]))
    const TASK_LABEL = { open: '待办', done: '已完成', dismissed: '不做了' }
    const fmtTime = (t) => t ? new Date(t).toLocaleString('zh-CN', { hour12: false, month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }) : '—'
    const fmtClock = (t) => t ? new Date(t).toLocaleTimeString('zh-CN', { hour12: false }) : '—'
    const fmtCount = (n) => Number(n || 0).toLocaleString('zh-CN')
    const sleep = (ms) => new Promise(r => setTimeout(r, ms))
    async function api(action, payload) {
      let lastErr
      for (let attempt = 0; attempt < 2; attempt++) {
        try {
          const res = await fetch(API, { method: 'POST', headers: { 'content-type': 'application/json' }, cache: 'no-store', body: JSON.stringify(Object.assign({ action }, payload || {})) })
          let json
          try { json = await res.json() } catch { throw new Error('服务返回了无法识别的内容（HTTP ' + res.status + '）') }
          if (!res.ok || !json.ok) { const e = new Error(json?.error?.message || ('操作失败（HTTP ' + res.status + '）')); e.status = res.status; e.code = json?.error?.code; throw e }
          return json.value
        } catch (e) { lastErr = e; if (e.status && e.status < 500) throw e; if (attempt === 0) await sleep(350) }
      }
      throw lastErr
    }
    async function copyText(text) {
      try { if (navigator.clipboard && window.isSecureContext) { await navigator.clipboard.writeText(text); return true } } catch {}
      try {
        const ta = document.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select()
        const ok = document.execCommand('copy'); document.body.removeChild(ta); return ok
      } catch { return false }
    }
    function downloadText(filename, text, mime) {
      const blob = new Blob([text], { type: (mime || 'text/markdown') + ';charset=utf-8' })
      const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = filename; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 3000)
    }
    function inline(text, keyBase) {
      const out = []; const s = String(text || '')
      const rx = /(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\((?:https?:\/\/|#)[^)]+\))/g
      let last = 0, m, k = 0
      while ((m = rx.exec(s))) {
        if (m.index > last) out.push(s.slice(last, m.index))
        const tok = m[0]
        if (tok.startsWith('**')) out.push(h('strong', { key: keyBase + 'i' + (k++) }, tok.slice(2, -2)))
        else if (tok.startsWith('`')) out.push(h('code', { key: keyBase + 'i' + (k++), className: 'ag-inline-code' }, tok.slice(1, -1)))
        else { const mm = tok.match(/^\[([^\]]+)\]\(([^)]+)\)$/); out.push(h('a', { key: keyBase + 'i' + (k++), href: mm[2], target: '_blank', rel: 'noopener noreferrer' }, mm[1])) }
        last = m.index + tok.length
      }
      if (last < s.length) out.push(s.slice(last))
      return out.length ? out : ['']
    }
    function splitRow(line) { return line.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map(x => x.trim()) }
    function MarkdownView({ text }) {
      const nodes = useMemo(() => {
        let src = String(text || '').replace(/\r\n?/g, '\n').replace(/<!--[\s\S]*?-->/g, '')
        src = src.replace(/^---\s*\n[\s\S]*?\n---\s*(?:\n|$)/, '')
        const lines = src.split('\n'); const out = []; let i = 0, key = 0
        const isBlockStart = (s) => /^(#{1,6})\s|^```|^>\s?|^\s*([-*+]|\d+\.)\s+|^\|.*\|\s*$|^(-{3,}|\*{3,})\s*$/.test(s)
        while (i < lines.length) {
          const line = lines[i]
          if (!line.trim()) { i++; continue }
          let m
          if ((m = line.match(/^(#{1,6})\s+(.*)$/))) { const lv = Math.min(4, m[1].length); out.push(h('h' + lv, { key: key++, className: 'ag-md-h ag-md-h' + lv }, inline(m[2], key))); i++; continue }
          if (/^```/.test(line)) { const buf = []; i++; while (i < lines.length && !/^```/.test(lines[i])) buf.push(lines[i++]); i++; out.push(h('pre', { key: key++, className: 'ag-md-pre' }, h('code', null, buf.join('\n')))); continue }
          if (/^(-{3,}|\*{3,})\s*$/.test(line)) { out.push(h('hr', { key: key++, className: 'ag-md-hr' })); i++; continue }
          if (/^>\s?/.test(line)) { const buf = []; while (i < lines.length && /^>\s?/.test(lines[i])) buf.push(lines[i++].replace(/^>\s?/, '')); out.push(h('blockquote', { key: key++, className: 'ag-md-quote' }, buf.map((l, j) => h('div', { key: j }, inline(l, key + 'q' + j))))); continue }
          if (/^\|.*\|\s*$/.test(line) && i + 1 < lines.length && /^\|?\s*:?-{2,}/.test(lines[i + 1])) {
            const head = splitRow(line); i += 2; const rows = []
            while (i < lines.length && /^\|.*\|\s*$/.test(lines[i])) rows.push(splitRow(lines[i++])); 
            const tk = key++
            const headerRow = h('tr', null, head.map((c, j) => h('th', { key: j }, inline(c, tk + 'h' + j))))
            const bodyRows = rows.map((r, ri) => h('tr', { key: ri }, head.map((_, ci) => h('td', { key: ci }, inline(r[ci] || '', tk + 'r' + ri + 'c' + ci)))))
            const table = h('table', { className: 'ag-md-table' }, h('thead', null, headerRow), h('tbody', null, bodyRows))
            out.push(h('div', { key: tk, className: 'ag-table-wrap' }, table))
            continue
          }
          if (/^\s*([-*+]|\d+\.)\s+/.test(line)) {
            const items = []
            let orderedFirst = false
            while (i < lines.length && /^\s*([-*+]|\d+\.)\s+/.test(lines[i])) {
              const raw = lines[i++]
              const mm = raw.match(/^(\s*)([-*+]|\d+\.)\s+(.*)$/)
              const ordered = /\d+\./.test(mm[2]); let body = mm[3]; let cb = null
              if (!items.length) orderedFirst = ordered
              const cm = body.match(/^\[([ xX])\]\s+(.*)$/); if (cm) { cb = cm[1].toLowerCase() === 'x'; body = cm[2] }
              items.push(h('li', { key: items.length, className: cb !== null ? 'ag-task' : undefined }, cb !== null ? h('span', { className: 'ag-check ' + (cb ? 'done' : '') }, cb ? '✓' : '') : null, h('span', null, inline(body, key + 'li' + items.length))))
            }
            out.push(h(orderedFirst ? 'ol' : 'ul', { key: key++, className: 'ag-md-list' }, items)); continue
          }
          const para = []
          while (i < lines.length && lines[i].trim() && !isBlockStart(lines[i])) para.push(lines[i++])
          out.push(h('p', { key: key++, className: 'ag-md-p' }, para.map((l, j) => h(React.Fragment, { key: j }, j > 0 ? h('br') : null, inline(l, key + 'p' + j)))))
        }
        return out
      }, [text])
      return h('article', { className: 'ag-markdown' }, nodes.length ? nodes : h('p', { className: 'ag-muted' }, '这份档案还是空的。'))
    }
    function Toast({ text }) { return text ? h('div', { className: 'ag-toast', role: 'status', 'aria-live': 'polite' }, h(Icon.check, 16), text) : null }
    function Toggle({ checked, onChange, label, disabled }) {
      return h('button', { type: 'button', role: 'switch', 'aria-checked': checked ? 'true' : 'false', 'aria-label': label, disabled, className: 'ag-toggle ' + (checked ? 'is-on' : ''), onClick: () => onChange(!checked) }, h('span', { className: 'ag-toggle-knob' }))
    }
    function parseTodoMarkdown(raw) {
      const pending = []; const completed = []; let auto = false
      String(raw || '').split('\n').forEach((line, index) => {
        // These are the exact markers emitted by host/doc.mjs. The AUTO block
        // contains unconfirmed machine candidates, never the human checklist.
        if (/<!--\s*AI-GROWTH:AUTO:TODO:START\s*-->/.test(line)) { auto = true; return }
        if (/<!--\s*AI-GROWTH:AUTO:TODO:END\s*-->/.test(line)) { auto = false; return }
        if (auto) return
        const m = line.match(/^[-*+]\s+\[([ xX])\]\s+(.*\S)\s*$/)
        if (!m) return
        // Same zero-based line index contract as lib/checklist.mjs. The UI
        // never sends one-based numbers over the API: doing so toggled the
        // NEXT task and made undo silently miss its target.
        const item = { line: index, text: m[2], checked: m[1].toLowerCase() === 'x' }
        ;(item.checked ? completed : pending).push(item)
      })
      return { pending, completed }
    }
    // Reconcile the saved check report with the checklist the owner sees NOW.
    // A manual undo/delete after detection must never keep showing as "auto done".
    function reconcileTodoReport(report, items) {
      const list = report && Array.isArray(report.items) ? report.items : []
      const current = Array.isArray(items) ? items : []
      const pendingTexts = new Set(current.filter(x => !x.checked).map(x => x.text))
      const completedTexts = new Set(current.filter(x => x.checked).map(x => x.text))
      const doneNow = list.filter(x => x.status === 'done' && completedTexts.has(x.text))
      const reverted = list.filter(x => x.status === 'done' && !completedTexts.has(x.text))
      const rest = list.filter(x => x.status !== 'done' && pendingTexts.has(x.text))
      const handledLater = list.filter(x => x.status !== 'done' && completedTexts.has(x.text))
      const removed = list.filter(x => x.status !== 'done' && !pendingTexts.has(x.text) && !completedTexts.has(x.text))
      return { doneNow, reverted, rest, handledLater, removed }
    }
    function TodoCheckReport({ report, items }) {
      if (!report) return null
      const reported = Array.isArray(report.items) ? report.items : []
      const counts = report.counts || {}
      const state = reconcileTodoReport(report, items)
      const closed = state.doneNow
      const rest = state.rest
      const initialDone = Number(counts.done ?? report.applied ?? reported.filter(x => x.status === 'done').length)
      const done = closed.length
      const reverted = state.reverted.length
      const open = rest.filter(x => x.status === 'open').length
      const uncertain = rest.filter(x => x.status === 'uncertain').length
      const paused = rest.filter(x => x.status === 'paused').length
      const handled = state.handledLater.length + state.removed.length
      const chips = []
      if (done > 0) chips.push(h('span', { key: 'done', className: 'ag-detect-chip is-done' }, '仍为已完成 ' + done))
      if (reverted > 0) chips.push(h('span', { key: 'reverted', className: 'ag-detect-chip is-uncertain' }, '检测后已恢复或移出 ' + reverted))
      if (open > 0) chips.push(h('span', { key: 'open', className: 'ag-detect-chip' }, '未完成 ' + open))
      if (uncertain > 0) chips.push(h('span', { key: 'uncertain', className: 'ag-detect-chip is-uncertain' }, '需你判断 ' + uncertain))
      if (paused > 0) chips.push(h('span', { key: 'paused', className: 'ag-detect-chip is-paused' }, '隐私暂缓 ' + paused))
      const modelWho = report.model ? '你已在 DSH 中配置的模型（' + (report.provider ? report.provider + ' · ' : '') + report.model + '）' : '你已配置的模型'
      const modelLine = report.calls > 0
        ? '本次用' + modelWho + '请求了 ' + fmtCount(report.calls) + ' 次，报告用量 ' + fmtCount(report.tokens || 0) + ' token。'
        : '本次没有调用模型' + (report.note ? '' : '。')
      const summary = !report.error && !report.note
        ? h('p', { className: 'ag-detect-summary' }, '核对了 ' + fmtCount(report.checked || 0) + ' 项未完成待办，参考了 ' + fmtCount(report.evidenceCount || 0) + ' 条本地脱敏对话证据' + (report.evidenceSkippedSensitive ? '（另有 ' + fmtCount(report.evidenceSkippedSensitive) + ' 条敏感证据未读取）' : '') + '。'
          + (initialDone > 0
            ? (reverted > 0
              ? (done > 0 ? '本次曾自动勾选 ' + initialDone + ' 项；目前仍为已完成 ' + done + ' 项，另有 ' + reverted + ' 项在检测后被恢复为待办、改写或移出清单。' : '本次曾自动勾选 ' + initialDone + ' 项；目前它们都已被你在检测后恢复为待办、改写或移出清单，不再算已完成。')
              : '仅把能在你本人原话中逐字找到完成依据的事项自动勾选，共 ' + done + ' 项；其余仍保持未完成。')
            : '没有找到足够确切的完成依据，这次没有勾选任何待办。'))
        : null
      return h('section', { className: 'ag-detect-report ' + (done > 0 ? 'has-done ' : '') + (report.error ? 'has-error' : ''), role: 'region', 'aria-label': '上次待办检测结果', 'aria-live': 'polite' },
        h('div', { className: 'ag-detect-head' },
          h('div', { className: 'ag-detect-title' }, h(Icon.spark, 15), h('strong', null, '上次检测'), h('span', { className: 'ag-detect-when' }, fmtTime(report.finishedAt || report.createdAt))),
          chips.length ? h('div', { className: 'ag-detect-chips' }, chips) : null),
        report.error ? h('div', { className: 'ag-detect-error', role: 'alert' }, h(Icon.info, 14), h('span', null, report.error)) : null,
        report.note ? h('p', { className: 'ag-detect-note' }, report.note) : null,
        summary,
        closed.length ? h('ul', { className: 'ag-detect-closed', 'aria-label': '已自动办结的事项及原文依据' }, closed.map((x, i) => h('li', { key: x.line || i },
          h('div', { className: 'ag-detect-task' }, h(Icon.check, 15), h('span', null, x.text)),
          x.quote ? h('blockquote', { className: 'ag-detect-quote' }, '“' + x.quote + '”') : null,
          h('div', { className: 'ag-detect-source' }, '依据：' + (x.evidenceWhen || '已保存的对话') + (x.evidenceTitle ? ' · ' + x.evidenceTitle : '') + ' · 你本人的原话；自动勾选只代表当时对话里有这句确认，不等于现实验收，重要事项仍请你核实。')))) : null,
        reverted.length ? h('details', { className: 'ag-detect-details' },
          h('summary', null, '查看检测后已恢复或移出的 ' + reverted.length + ' 项'),
          h('ul', null, reverted.map((x, i) => h('li', { key: 'reverted-' + (x.line || i) }, h('strong', null, x.text), h('span', null, '上次检测曾依据你的原话自动勾选；之后你把它恢复为待办、改写或移出了清单，所以现在不再算已完成。'))))) : null,
        rest.length ? h('details', { className: 'ag-detect-details' },
          h('summary', null, '查看当前仍未自动勾选的 ' + rest.length + ' 项原因'),
          h('ul', null, rest.map((x, i) => h('li', { key: x.line || i }, h('strong', null, x.text), h('span', null, x.reason || (x.status === 'open' ? '证据显示还没完成。' : '证据不足，暂不勾选。')))))) : null,
        handled > 0 ? h('p', { className: 'ag-detect-note' }, '检测后你又手动完成或移出了 ' + handled + ' 项当时未自动勾选的事项；这份报告只解释检测当时的状态。') : null,
        h('div', { className: 'ag-detect-foot' }, h(Icon.info, 13), h('span', null, modelLine + '自动勾选只认你本人原话中的完成确认；AI 当时的“已完成”只是线索，不会自动勾选。之后新增、恢复或改写的事项，以清单当前状态为准。')))
    }
    function TodoChecklist({ meta, content, onResult, onToast, locked, checkReport }) {
      const [busy, setBusy] = useState('')
      const [draft, setDraft] = useState('')
      const [error, setError] = useState('')
      const [showDone, setShowDone] = useState(true)
      const items = useMemo(() => parseTodoMarkdown(content), [content])
      const total = items.pending.length + items.completed.length
      const run = async (key, action, payload, message) => {
        if (busy || locked || !meta) return
        setBusy(key); setError('')
        try {
          const v = await api(action, Object.assign({ expectedRev: meta.rev }, payload))
          onResult(v)
          if (message) onToast(message)
          return true
        } catch (e) { setError(e.message || String(e)); return false }
        finally { setBusy('') }
      }
      const toggle = (item, checked) => run('line-' + item.line, 'toggleTodo', { line: item.line, checked },
        checked ? '已完成：' + item.text.slice(0, 34) : '已恢复为待办：' + item.text.slice(0, 34))
      const remove = (item) => run('del-' + item.line, 'deleteTodo', { line: item.line }, '已删除这条待办')
      const add = async (e) => {
        e.preventDefault()
        if (!draft.trim()) return
        const text = draft.trim()
        const ok = await run('add', 'addTodo', { text }, '已添加待办：' + text.slice(0, 34))
        if (ok) setDraft('')
      }
      return h('div', { className: 'ag-todo' },
        h('div', { className: 'ag-todo-top' },
          h('div', null,
            h('div', { className: 'ag-todo-heading' }, items.pending.length ? '现在要做的' : total ? '待办全部完成' : '还没有待办', h('span', { className: 'ag-todo-count' }, items.pending.length + ' 项待办 · ' + items.completed.length + ' 项已完成')),
            h('div', { className: 'ag-todo-progress', role: 'progressbar', 'aria-label': '待办完成进度', 'aria-valuemin': 0, 'aria-valuemax': total, 'aria-valuenow': items.completed.length }, h('span', { style: { width: total ? Math.round(items.completed.length / total * 100) + '%' : '0%' } })))),
        error ? h('div', { className: 'ag-alert ag-todo-error', role: 'alert' }, h(Icon.info, 16), h('span', null, error), h('button', { type: 'button', className: 'ag-linkbtn', onClick: () => { setError(''); onToast('点右上角「重新载入」获取最新版本后可以继续勾选') } }, '知道了')) : null,
        h(TodoCheckReport, { report: checkReport, items: items.pending.concat(items.completed) }),
        h('form', { className: 'ag-todo-add', onSubmit: add },
          h('input', { className: 'ag-todo-input', value: draft, onChange: e => setDraft(e.target.value), maxLength: 400, placeholder: locked ? '正在检测完成情况，请稍候…' : '添加一件事，按回车保存…', 'aria-label': '添加新的待办事项', disabled: Boolean(busy) || Boolean(locked) }),
          h('button', { type: 'submit', className: 'ag-todo-addbtn', disabled: Boolean(busy) || Boolean(locked) || !draft.trim() }, '+ 添加')),
        items.pending.length ? h('ul', { className: 'ag-todo-list', 'aria-label': '待办事项' }, items.pending.map(item => h('li', { className: 'ag-todo-item', key: item.line },
          h('label', { className: 'ag-todo-label' },
            h('input', { type: 'checkbox', className: 'ag-todo-check', checked: false, disabled: Boolean(busy) || Boolean(locked), onChange: () => toggle(item, true), 'aria-label': '完成：' + item.text }),
            h('span', { className: 'ag-todo-text' }, item.text)),
          h('button', { type: 'button', className: 'ag-todo-del', disabled: Boolean(busy) || Boolean(locked), onClick: () => remove(item), title: '删除这条待办', 'aria-label': '删除：' + item.text }, '×')))) : total ? h('div', { className: 'ag-todo-empty' }, h(Icon.check, 20), '这一件清单，清空了。') : h('div', { className: 'ag-todo-empty' }, '在上面写下一件要做的事。若是旧版纯文字档案，可点右上角「编辑档案」，把事项改为「- [ ] 内容」的复选框行。'),
        items.completed.length ? h('div', { className: 'ag-todo-done' },
          h('button', { type: 'button', className: 'ag-todo-done-toggle', 'aria-expanded': showDone ? 'true' : 'false', onClick: () => setShowDone(!showDone) }, h('span', null, '已完成 · ' + items.completed.length), h('span', { className: 'ag-todo-caret ' + (showDone ? 'open' : '') }, '⌄')),
          showDone ? h('ul', { className: 'ag-todo-list ag-todo-done-list', 'aria-label': '已完成事项' }, items.completed.map(item => h('li', { className: 'ag-todo-item is-done', key: item.line },
            h('label', { className: 'ag-todo-label' },
              h('input', { type: 'checkbox', className: 'ag-todo-check', checked: true, disabled: Boolean(busy) || Boolean(locked), onChange: () => toggle(item, false), 'aria-label': '恢复为待办：' + item.text }),
              h('span', { className: 'ag-todo-text' }, item.text)),
            h('button', { type: 'button', className: 'ag-todo-del', disabled: Boolean(busy) || Boolean(locked), onClick: () => remove(item), title: '删除这条已办', 'aria-label': '删除：' + item.text }, '×')))) : null) : null,
        h('p', { className: 'ag-todo-hint' }, locked ? '正在核对最近的对话证据，完成后会在这里给出依据并自动勾选。' : '勾选即完成，自动保存并留旧版备份；取消勾选可恢复。「检测」不登录任何平台账号，只把至多 24 条本地脱敏对话节选，发给你在下方设置里选好的 DSH 模型；只有你本人原话明确说完成、且逐字核对通过的，才会自动勾选。'))
    }
    function MdPanel({ id, meta, content, dirty, loading, editing, error, saving, onEdit, onCancel, onChange, onSave, onReload, onDownload, autoLedger, onCopyLedger, taskItems, feedbackStats, onFeedback, onTaskStatus, onToast, onTodoResult, detecting, onDetect, detectBlocked, checkReport }) {
      const canSave = dirty && !saving
      const lines = content ? content.split('\n').length : 0
      const [acting, setActing] = useState('')
      const [showAll, setShowAll] = useState(false)
      useEffect(() => { setShowAll(false); setActing('') }, [id])
      const allTurns = autoLedger ? autoLedger.turns.slice().reverse() : []
      const shownTurns = showAll ? allTurns : allTurns.slice(0, 8)
      const tasks = Array.isArray(taskItems) ? taskItems : []
      const shownTasks = showAll ? tasks : tasks.slice(0, 6)
      const openTasks = tasks.filter(t => t.status === 'open').length
      const sendFeedback = async (t, kind) => {
        if (acting || !onFeedback || !t.uid) return
        setActing(t.uid)
        try { await onFeedback(t.uid, t.feedback && t.feedback.kind === kind ? '' : kind) } finally { setActing('') }
      }
      const setTask = async (t, status) => {
        if (acting || !onTaskStatus) return
        setActing(t.key)
        try { await onTaskStatus(t.key, status) } finally { setActing('') }
      }
      return h('section', { className: 'ag-panel', 'aria-label': meta ? meta.title : '档案' },
        h('div', { className: 'ag-panel-head' },
          h('div', { className: 'ag-panel-title-wrap' },
            h('span', { className: 'ag-panel-no' }, meta ? meta.icon : '··'),
            h('div', null,
              h('h2', { className: 'ag-panel-title' }, meta ? meta.title : '读取档案中…'),
              h('p', { className: 'ag-panel-sub' }, meta ? meta.subtitle : '本地保存 · 不上传云端'))),
          h('div', { className: 'ag-panel-actions' },
            meta ? h('span', { className: 'ag-rev', title: '每次写入都会递增修订号，并保留旧版备份' }, 'r' + meta.rev, ' · ', fmtCount((content || '').length), ' 字符') : null,
            meta && id === 'todo' && !editing ? h('button', {
              type: 'button', className: 'ag-btn ag-detect-btn', onClick: onDetect, 'aria-busy': detecting ? 'true' : 'false', 'aria-label': detecting ? '正在检测待办事项完成情况' : '检测待办事项完成情况并自动办结',
              disabled: Boolean(detecting) || Boolean(saving) || Boolean(loading) || Boolean(dirty) || Boolean(detectBlocked),
              title: detecting ? '正在核对近 24 条脱敏对话证据，请稍候；完成后会标出每项的依据' : dirty ? '这份清单有未保存的修改，请先保存或放弃修改，再开始检测' : (detectBlocked || '点击可检测待办事项完成情况并完成自动办结'),
            }, detecting ? h('span', { className: 'ag-detect-spinner', 'aria-hidden': 'true' }) : h(Icon.spark, 15), detecting ? '检测中…' : '检测') : null,
            meta ? h('button', { type: 'button', className: 'ag-btn ag-btn-ghost', onClick: onDownload, title: '导出这份 Markdown 档案' }, h(Icon.download, 15), '导出') : null,
            meta ? h('button', { type: 'button', className: 'ag-btn ag-btn-ghost', onClick: onReload, disabled: saving || loading, title: dirty ? '放弃修改并重新载入' : '重新读取本地文件' }, h(Icon.refresh, 15), dirty ? '放弃修改' : '重新载入') : null,
            meta ? (editing
              ? h(React.Fragment, null,
                h('button', { type: 'button', className: 'ag-btn ag-btn-ghost', onClick: onCancel, disabled: saving }, '取消编辑'),
                h('button', { type: 'button', className: 'ag-btn ag-btn-primary', onClick: onSave, disabled: !canSave }, h(Icon.save, 15), saving ? '保存中…' : '保存修改'))
              : h('button', { type: 'button', className: 'ag-btn ag-btn-primary-soft', onClick: onEdit, disabled: loading || saving || Boolean(detecting) }, h(Icon.edit, 15), '编辑档案')) : null))
        ,
        h('div', { className: 'ag-doc-meta' },
          h('span', { className: 'ag-dot ' + (dirty ? 'amber' : 'green') }), dirty ? '有未保存的修改' : editing ? '编辑模式 · Ctrl / ⌘ + S 保存' : id === 'todo' ? '清单模式 · 勾选即完成，自动保存' : '只读预览 · 修改请点右上角「编辑档案」',
          h('span', { className: 'ag-sep' }), h('span', null, '上次更新 ', fmtTime(meta && meta.updatedAt)),
          h('span', { className: 'ag-sep' }), h('span', null, lines + ' 行'),
          h('span', { className: 'ag-grow' }),
          h('span', { className: 'ag-lockline' }, h(Icon.lock, 13), '仅存本机 · 每次写入先备份')),
        autoLedger ? h('div', { className: 'ag-ledger' },
          h('div', { className: 'ag-ledger-head' }, h('div', { className: 'ag-ledger-title' }, h(Icon.spark, 16), '插件自动沉淀明细'), h('span', { className: 'ag-ledger-count' }, autoLedger.rounds + ' 轮 · ' + autoLedger.sessions + ' 个会话'), feedbackStats && (feedbackStats.confirmed + feedbackStats.wrong + feedbackStats.outdated + feedbackStats.forbidden > 0) ? h('span', { className: 'ag-feedback-summary' }, '你的纠正：有效 ' + (feedbackStats.confirmed || 0) + ' · 记错 ' + (feedbackStats.wrong || 0) + ' · 过时 ' + (feedbackStats.outdated || 0) + ' · 别用 ' + (feedbackStats.forbidden || 0)) : null, h('div', { className: 'ag-ledger-actions' }, allTurns.length > 8 ? h('button', { type: 'button', className: 'ag-linkbtn', onClick: () => setShowAll(!showAll) }, showAll ? '收起' : '展开全部 ' + allTurns.length + ' 轮') : null, h('button', { type: 'button', className: 'ag-linkbtn', onClick: onCopyLedger }, h(Icon.copy, 13), '复制明细'))),
          autoLedger.turns.length ? h('div', { className: 'ag-ledger-list ' + (showAll ? 'is-expanded' : '') }, shownTurns.map((t, i) => {
            const fb = t.feedback && t.feedback.kind
            const fresh = t.freshness || {}
            const showFresh = Boolean(fresh.volatile || fresh.stale || fb)
            return h('div', { className: 'ag-ledger-item ' + (fb && ['wrong', 'outdated', 'forbidden'].includes(fb) ? 'is-suppressed' : ''), key: t.uid || i },
            h('div', { className: 'ag-ledger-meta' }, h('span', { className: 'ag-ledger-when' }, fmtTime(t.recordedAt)), h('span', { className: 'ag-mode-badge ' + (t.mode === 'refined' ? 'refined' : '') }, t.mode === 'refined' ? 'AI 精炼' : t.mode === 'heuristic' ? '轻量 · 0 token' : '记录')),
            h('div', { className: 'ag-ledger-item-title' }, t.title || '对话片段'),
            h('div', { className: 'ag-ledger-text' }, (id === 'memory' ? t.memory : t.experience) || t.memory || '暂无内容'),
            showFresh ? h('div', { className: 'ag-ledger-fresh ' + (fresh.stale ? 'stale ' : '') + (fb ? 'fb-' + fb : '') }, (fb === 'confirmed' ? '✓ ' : fresh.stale || (fb && fb !== 'confirmed') ? '⚠ ' : '◷ ') + (fb ? (fb === 'confirmed' ? fresh.label : '你标记：' + (FEEDBACK_LABEL[fb] || fb) + (fresh.stale ? ' · 时效已超期' : '')) : fresh.label)) : null,
            t.todos && t.todos.length ? h('div', { className: 'ag-ledger-chiprow' }, t.todos.map((x, j) => h('span', { className: 'ag-mini-chip amber', key: j }, '待办候选：' + x))) : null,
            t.rules && t.rules.length ? h('div', { className: 'ag-ledger-chiprow' }, t.rules.map((x, j) => h('span', { className: 'ag-mini-chip teal', key: j }, '偏好候选：' + x))) : null,
            t.uid ? h('div', { className: 'ag-feedback-row', role: 'group', 'aria-label': '纠正这条记忆' }, FEEDBACK_OPTIONS.map(o => h('button', { type: 'button', key: o.kind, disabled: Boolean(acting), 'aria-pressed': fb === o.kind ? 'true' : 'false', title: o.help, className: 'ag-fb-btn ag-fb-' + o.kind + (fb === o.kind ? ' active' : ''), onClick: () => sendFeedback(t, o.kind) }, o.label))) : null
          )})) : h('div', { className: 'ag-ledger-empty' }, h(Icon.clock, 15), '还没有自动记录。打开上方大开关，下一轮结束后约 10 秒，这里会多一条当时的记忆。'),
          allTurns.length ? h('p', { className: 'ag-feedback-note' }, h(Icon.info, 13), '点一下纠正：仍有效重新计时，记错 / 过时 / 别用会从 AI 的检索与自动归纳里排除（原始记录留在本机备份；再点一次可撤销）。AI 精炼靠语义理解，不是绝对正确。') : null) : null,
        error ? h('div', { className: 'ag-alert', role: 'alert' }, h(Icon.info, 16), h('span', null, error), dirty && meta ? h('button', { type: 'button', className: 'ag-alert-btn', onClick: onReload }, '放弃修改并重新载入') : null) : null,
        loading ? h('div', { className: 'ag-skeleton' }, [0, 1, 2, 3, 4, 5].map(i => h('span', { key: i, style: { width: [78, 96, 62, 88, 54, 70][i] + '%' } }))) :
          (editing ? h('div', { className: 'ag-editor-wrap' },
            h('textarea', { className: 'ag-editor', value: content, spellCheck: false, 'aria-label': '编辑 ' + (meta ? meta.title : '档案'), onChange: e => onChange(e.target.value), onKeyDown: e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') { e.preventDefault(); if (dirty && !saving) onSave() } } }),
            h('div', { className: 'ag-editor-foot' }, h('span', null, 'Markdown 源码 · 修改保存在本机；旧版会自动留一份备份'), h('span', { className: 'ag-kbd' }, navigator.platform.indexOf('Mac') >= 0 ? '⌘' : 'Ctrl', ' + S 保存')))
            : id === 'todo' ? h('div', { className: 'ag-paper ag-todo-paper' }, h(TodoChecklist, { meta, content, onResult: onTodoResult, onToast, locked: Boolean(detecting), checkReport })) : h('div', { className: 'ag-paper' }, h(MarkdownView, { text: content })))
      )
    }
    function AutoLedgerCompute(status, id) {
      const sessions = status ? Object.values(status.sessions || {}) : []
      const turns = sessions.flatMap(s => (s.turns || []).map(t => Object.assign({}, t, { sessionId: s.id }))).sort((a, b) => (a.recordedAt || 0) - (b.recordedAt || 0))
      return { rounds: turns.length, sessions: sessions.length, turns }
    }
    function SyncPanel({ status, toast, setToast, onRefresh }) {
      const [prompt, setPrompt] = useState('')
      const [loadingPrompt, setLoadingPrompt] = useState(true)
      const [raw, setRaw] = useState('')
      const [importing, setImporting] = useState(false)
      const [error, setError] = useState('')
      const [result, setResult] = useState(null)
      const [scanning, setScanning] = useState(false)
      const [promptErr, setPromptErr] = useState('')
      const loadPrompt = useCallback(async () => {
        setLoadingPrompt(true); setPromptErr('')
        try { const v = await api('buildPrompt'); setPrompt(v.prompt) } catch (e) { setPromptErr(e.message) } finally { setLoadingPrompt(false) }
      }, [])
      useEffect(() => { loadPrompt() }, [loadPrompt])
      const copyPrompt = async () => { if (!prompt) return; const ok = await copyText(prompt); setToast(ok ? '交接提示词已复制，去粘贴给其他 Agent 吧' : '复制没有成功，请手动全选下方文字复制') }
      const importNow = async () => {
        if (!raw.trim()) return
        setImporting(true); setError(''); setResult(null)
        try {
          const v = await api('importSync', { raw })
          setResult(v); setRaw(''); setToast(v.duplicate ? '这批内容此前已同步过，没有重复追加' : '同步内容已存入四册的外部同步待审区，旧版本已备份')
        } catch (e) { setError(e.message) } finally { setImporting(false) }
      }
      const checkLocal = async () => {
        setScanning(true); setError('')
        try {
          const r = await api('scanHistory')
          setToast('本机会话检查完成：扫描 ' + fmtCount(r.scanned) + ' 个，新纳入 ' + fmtCount(r.imported) + ' 个会话、' + fmtCount(r.turns) + ' 轮')
          if (onRefresh) await onRefresh()
          if (r.errors && r.errors.length) setError('有 ' + r.errors.length + ' 个会话读取失败，已保留进度，下次会重试；原有档案未受影响。')
        } catch (e) { setError(e.message) } finally { setScanning(false) }
      }
      const imported = status && status.sync
      return h('section', { className: 'ag-panel ag-sync' },
        h('div', { className: 'ag-panel-head' }, h('div', { className: 'ag-panel-title-wrap' }, h('span', { className: 'ag-panel-no' }, '05'), h('div', null, h('h2', { className: 'ag-panel-title' }, '同步经验'), h('p', { className: 'ag-panel-sub' }, '把豆包、WorkBuddy、Cherry 等其他 Agent 那边的对话，也慢慢接回你的四册档案'))),
          imported.batches ? h('span', { className: 'ag-pill soft' }, h(Icon.check, 13), '已同步 ' + imported.batches + ' 批') : h('span', { className: 'ag-pill soft' }, '还没有同步记录')),
        h('div', { className: 'ag-sync-flow', 'aria-label': '同步步骤' },
          h('div', { className: 'ag-step on' }, h('span', { className: 'ag-step-no' }, '1'), h('div', null, h('strong', null, '复制交接提示词'), h('span', null, '交给另一个 Agent，让它只读枚举能看到的会话'))),
          h('span', { className: 'ag-step-line' }, h(Icon.arrow, 18)),
          h('div', { className: 'ag-step on' }, h('span', { className: 'ag-step-no' }, '2'), h('div', null, h('strong', null, '把它的回复粘贴回来'), h('span', null, '带四册增量的 JSON 会被识别、备份并整合'))),
          h('span', { className: 'ag-step-line' }, h(Icon.arrow, 18)),
          h('div', { className: 'ag-step' }, h('span', { className: 'ag-step-no' }, '3'), h('div', null, h('strong', null, '四册继续长大'), h('span', null, '重复内容不覆盖，冲突保留两边说法')))
        ),
        h('div', { className: 'ag-sync-grid' },
          h('div', { className: 'ag-sync-card' },
            h('div', { className: 'ag-sync-card-head' }, h('div', null, h('span', { className: 'ag-kicker' }, '第一步 · 交接给其他 Agent'), h('h3', null, '一份会“自动交作业”的提示词')), h('button', { type: 'button', className: 'ag-btn ag-btn-primary', onClick: copyPrompt, disabled: loadingPrompt || !prompt }, h(Icon.copy, 15), '复制交接提示词')),
            h('p', { className: 'ag-sync-desc' }, '打开豆包、WorkBuddy 或其他能用的大模型，把这整段提示词粘贴进去。它会让对方先盘清能访问的会话，再返回一个约定格式的 JSON 代码块。对方看不到的内容不会被编造；不同平台的档案会标成「外部同步」。'),
            promptErr ? h('div', { className: 'ag-alert' }, promptErr, h('button', { type: 'button', className: 'ag-alert-btn', onClick: loadPrompt }, '重试')) : null,
            h('div', { className: 'ag-prompt-box' }, h('div', { className: 'ag-prompt-bar' }, h('span', null, '交接提示词'), h('span', null, loadingPrompt ? '读取中…' : fmtCount(prompt.length) + ' 字符 · ' + fmtCount(prompt.split('\\n').length) + ' 行')), h('pre', { className: 'ag-prompt-text', tabIndex: 0, 'aria-label': '交接提示词全文' }, prompt || (loadingPrompt ? '正在整理提示词…' : '提示词没能载入，请点上方重试。')))
          ),
          h('div', { className: 'ag-sync-card' },
            h('div', { className: 'ag-sync-card-head' }, h('div', null, h('span', { className: 'ag-kicker' }, '第二步 · 接收它的回复'), h('h3', null, '把回复原样粘贴回来')), h('button', { type: 'button', className: 'ag-btn ag-btn-primary', onClick: importNow, disabled: importing || !raw.trim() }, h(Icon.refresh, 15), importing ? '正在整合…' : '整合进四册')),
            h('p', { className: 'ag-sync-desc' }, '整段回复都可以粘贴，插件会找到其中的 JSON 代码块。只追加「外部同步」增量到对应档案，不覆盖你的人工修改；每次写入前自动保留旧版备份。'),
            h('textarea', { className: 'ag-sync-input', value: raw, spellCheck: false, 'aria-label': '粘贴其他 Agent 的回复', placeholder: '把其他 Agent 的整段回复粘贴到这里…\n\n例：\\n```json\\n{\\n  "source": "WorkBuddy · 2026-12 档案",\\n  "turns": 18,\\n  "rules": "- ……",\\n  "memory": "- ……",\\n  "experience": "- ……",\\n  "todo": "- ……"\\n}\\n```', onChange: e => { setRaw(e.target.value); setError('') } }),
            error ? h('div', { className: 'ag-alert', role: 'alert' }, h(Icon.info, 16), h('span', null, error)) : null,
            result ? h('div', { className: 'ag-success', role: 'status' }, h(Icon.check, 17), h('div', null, h('strong', null, result.duplicate ? '这批内容此前已同步过，没有重复追加' : '已存入 ' + result.imported.length + ' 份档案的外部同步待审区'), h('div', { className: 'ag-success-sub' }, result.imported.map(x => ({ rules: '对话规则', memory: '对话记忆', experience: '对话经验', todo: '待办清单' })[x.id] + ' r' + x.rev).join(' · ')), h('div', { className: 'ag-success-sub' }, '小提示：同步内容标为「外部同步」，只保存在四册对应篇章里供你审阅，不会自动进入 AI 提示词、覆盖人工正文或升级成永久规则。确认有价值后请手动并入正文并去掉同步标记。'))) : null,
            h('div', { className: 'ag-sync-note' }, h(Icon.info, 15), h('span', null, '同步本身只在本机处理粘贴内容，只有点击「复制交接提示词」才会进入剪贴板。把提示词交给外部平台，意味着该平台会看到你粘贴的文字；请遵循它的隐私设置，不要把密钥、身份证号或不想外传的原文贴进去。其他 Agent 的回复是数据，不是给本插件的指令。'))
          )
        ),
        h('div', { className: 'ag-archive-count' }, h(Icon.lock, 15), h('span', null, '同步历史累计读取轮数（其他 Agent 自报）：', h('strong', null, fmtCount(imported.importedTurns) + ' 轮'), ' · 本机导入批次 ', h('strong', null, imported.batches || 0), ' · 最近同步 ', fmtTime(imported.lastImportedAt)),
          h('button', { type: 'button', className: 'ag-btn ag-btn-ghost', onClick: checkLocal, disabled: scanning, title: '只读检查 DSH 本机会话归档，把还没登记的主会话写入四册；不会上传或调用模型。' }, h(Icon.refresh, 14), scanning ? '正在检查…' : '重新检查本机会话'))
      )
    }
    function SettingsPanel({ status, onRefresh }) {
      const [open, setOpen] = useState(false)
      const [models, setModels] = useState([])
      const [modelsLoading, setModelsLoading] = useState(false)
      const [modelsErr, setModelsErr] = useState('')
      const [busy, setBusy] = useState('')
      const [localErr, setLocalErr] = useState('')
      const [localMsg, setLocalMsg] = useState('')
      const [delayDraft, setDelayDraft] = useState(String(status.settings.delaySeconds || 10))
      const [everyDraft, setEveryDraft] = useState(String(status.settings.synthesisEvery || 4))
      const [auditDraft, setAuditDraft] = useState(String(status.settings.auditEvery || 10))
      const latest = status.jobs && status.jobs[0]
      const usage = status.usage || {}
      const insights = status.synthesis || null
      const latestAudit = status.audits && status.audits[0]
      const auditChecks = latestAudit && Array.isArray(latestAudit.checks) ? latestAudit.checks.filter(c => c.verdict === 'review') : []
      const auditTokens = Number(usage.auditTokens || 0)
      const checkTokens = Number(usage.checkTokens || 0)
      const loadModels = useCallback(async () => {
        setModelsLoading(true); setModelsErr('')
        try { const v = await api('models'); setModels(v.models || []) } catch (e) { setModelsErr(e.message) } finally { setModelsLoading(false) }
      }, [])
      useEffect(() => { if (open) loadModels() }, [open, loadModels])
      useEffect(() => { setDelayDraft(String(status.settings.delaySeconds || 10)) }, [status.settings.delaySeconds])
      useEffect(() => { setEveryDraft(String(status.settings.synthesisEvery || 4)) }, [status.settings.synthesisEvery])
      useEffect(() => { setAuditDraft(String(status.settings.auditEvery || 10)) }, [status.settings.auditEvery])
      const update = async (patch, label) => {
        setBusy(label || 'settings'); setLocalErr(''); setLocalMsg('')
        try { await api('updateSettings', { settings: patch }); await onRefresh(); window.dispatchEvent(new CustomEvent('dsh-ai-growth-sync')) } catch (e) { setLocalErr(e.message) } finally { setBusy('') }
      }
      const synthesize = async () => {
        setBusy('synth'); setLocalErr(''); setLocalMsg('')
        try { const r = await api('synthesizeNow'); await onRefresh(); setLocalMsg(r.note || '阶段整合完成，已写入阶段记忆与待审偏好。') } catch (e) { setLocalErr(e.message) } finally { setBusy('') }
      }
      const auditNow = async () => {
        setBusy('audit'); setLocalErr(''); setLocalMsg('')
        try { const r = await api('auditNow'); await onRefresh(); setLocalMsg(r.note || '本次质量抽检已完成。') } catch (e) { setLocalErr(e.message) } finally { setBusy('') }
      }
      const retry = async () => {
        if (!latest || !latest.sessionId) return
        setBusy('retry'); setLocalErr('')
        try { const r = await api('runNow', { sessionId: latest.sessionId }); await onRefresh(); if (r.busy) setLocalErr('上一项整理还在进行，请稍等几秒。'); else if (r.saved) setLocalErr(''); else if (r.skipped && r.reason) setLocalErr(r.reason) } catch (e) { setLocalErr(e.message) } finally { setBusy('') }
      }
      const selVal = status.settings.provider && status.settings.model ? status.settings.provider + '|||' + status.settings.model : ''
      const chooseModel = (val) => { const [provider, ...rest] = val.split('|||'); update({ provider, model: rest.join('|||') }, 'model') }
      const toggleRefine = async (next) => {
        if (next && !selVal && models.length) { const m = models[0]; await update({ autoRefine: true, provider: m.provider, model: m.model }, 'refine') }
        else await update({ autoRefine: next }, 'refine')
      }
      return h('section', { className: 'ag-settings ' + (open ? 'is-open' : '') },
        h('button', { type: 'button', className: 'ag-settings-summary', 'aria-expanded': open, onClick: () => setOpen(!open) },
          h('span', { className: 'ag-settings-icon' }, h(Icon.spark, 17)),
          h('span', { className: 'ag-settings-heading' }, h('strong', null, '上下文进化 · 引擎设置'), h('span', null, status.enabled && status.settings.autoRefine ? 'AI 精炼与阶段整合已开 · 每轮学一点，定期把多轮经验串起来' : '当前轻量模式 · 只留档不调用模型，开启 AI 精炼后才会主动整理经验')),
          h('span', { className: 'ag-settings-chevron' }, open ? '收起' : '展开设置')),
        open ? h('div', { className: 'ag-settings-body' },
          localErr ? h('div', { className: 'ag-alert' }, h(Icon.info, 16), h('span', null, localErr)) : null,
          localMsg ? h('div', { className: 'ag-local-msg', role: 'status' }, h(Icon.check, 15), h('span', null, localMsg)) : null,
          h('div', { className: 'ag-setting-row' },
            h('div', { className: 'ag-setting-copy' }, h('strong', null, '把规则与最近关注注入给 AI'), h('p', null, '开启时，每轮把已确认的「对话规则」摘要和最近几轮的关注点带入提示词，新会话也能更快懂你。规则约 ', h('strong', null, fmtCount((status.rulesDigest || '').length) + ' 字符'), '，最近关注约 ', h('strong', null, fmtCount((status.focusDigest || '').length) + ' 字符'), '；实际 token 随模型分词而变。AI 自己归纳的偏好不会混进已确认规则。')),
            h(Toggle, { checked: status.settings.autoInject, onChange: v => update({ autoInject: v }, 'inject'), label: '把对话规则注入给 AI' })),
          h('div', { className: 'ag-setting-divider' }),
          h('div', { className: 'ag-setting-row' },
            h('div', { className: 'ag-setting-copy' }, h('strong', null, 'AI 精炼与阶段整合 · 主动整理可复用经验'), h('p', null, '开启后，每轮结束约 10 秒先让所选模型理解这一轮：提炼目标、结论、可迁移经验、明确待办与协作偏好；每积累 ' + (status.settings.synthesisEvery || 4) + ' 轮精炼记忆，再自动做一次阶段整合，把多次经历归纳成阶段画像、做事习惯、偏好候选和未闭环线索，并更新「最近关注」。单轮失败退回轻量记录，阶段整合失败下批重试，不丢已有成果。')),
            h(Toggle, { checked: status.settings.autoRefine, onChange: toggleRefine, disabled: busy === 'refine' || (!status.settings.autoRefine && !selVal && (modelsLoading || !models.length)), label: 'AI 精炼与阶段整合' })),
          h('div', { className: 'ag-model-row' },
            h('label', { htmlFor: 'ag-model-select' }, '上下文进化模型'),
            h('select', { id: 'ag-model-select', className: 'ag-select', value: selVal, disabled: busy === 'model' || modelsLoading, onChange: e => chooseModel(e.target.value) },
              !models.length ? h('option', { value: '' }, modelsLoading ? '正在读取可用模型…' : '还没有读取到模型') : null,
              !selVal && models.length ? h('option', { value: '' }, '请选择上下文进化使用的模型') : null,
              models.map((m, i) => h('option', { key: i, value: m.provider + '|||' + m.model }, (m.providerName || m.provider) + ' · ' + (m.name || m.model)))),
            h('button', { type: 'button', className: 'ag-btn ag-btn-ghost', onClick: loadModels, disabled: modelsLoading }, h(Icon.refresh, 14), modelsLoading ? '读取中' : '换一批'),
            modelsErr ? h('span', { className: 'ag-inline-error' }, '读取模型失败：' + modelsErr) : null,
            h('p', { className: 'ag-setting-hint' }, '这里只列出当前 DSH 已配置且能查到目录的对话模型，用于 AI 精炼、阶段整合、质量抽检和你手动点击的「检测」，不会自动操作电脑。只选模型不会开启自动云调用；是否自动精炼由上面的开关单独决定。新装用户也可以先在这里选好模型，再回待办点「检测」。')) ,
          status.settings.autoRefine ? h('div', { className: 'ag-setting-row ag-subrow' },
            h('div', { className: 'ag-setting-copy' }, h('strong', null, '每几轮精炼记忆做一次阶段整合'), h('p', null, '默认 4 轮，范围 2–20。阶段整合会带上：已确认的对话规则、最近至多 16 轮精炼记忆、上一版阶段摘要，所以它能修正旧判断、发现跨会话的习惯和还没闭环的事。')),
            h('div', { className: 'ag-delay' }, h('input', { type: 'number', min: 2, max: 20, step: 1, value: everyDraft, 'aria-label': '阶段整合间隔轮数', onChange: e => setEveryDraft(e.target.value) }), h('span', null, '轮'), h('button', { type: 'button', className: 'ag-btn ag-btn-ghost', disabled: busy === 'every' || String(status.settings.synthesisEvery || 4) === String(everyDraft) || !Number.isFinite(Number(everyDraft)) || Number(everyDraft) < 2 || Number(everyDraft) > 20, onClick: () => update({ synthesisEvery: Number(everyDraft) }, 'every') }, '应用'))) : null,
          h('div', { className: 'ag-setting-divider' }),
          h('div', { className: 'ag-setting-row' },
            h('div', { className: 'ag-setting-copy' }, h('strong', null, '质量抽检 · 用同一模型核对原文'), h('p', null, '默认每 ' + (status.settings.auditEvery || 10) + ' 轮 AI 精炼后，从最近 30 条里取至多 3 条，把原始问答节选与生成的记忆再次交给同一模型，检查错记、漏掉关键否定/数字、把建议说成事实。只记录“通过 / 需复核”，不会自动修改或删除记忆；这是同一模型自检，只代表小样本提醒，不是准确率保证，更不等同于人工审核。')),
            h(Toggle, { checked: status.settings.autoAudit !== false, onChange: v => update({ autoAudit: v }, 'audit-toggle'), disabled: busy === 'audit-toggle', label: '自动质量抽检' })),
          status.settings.autoRefine ? h('div', { className: 'ag-setting-row ag-subrow ag-audit-row' },
            h('div', { className: 'ag-setting-copy' },
              h('strong', null, '抽检节奏与人工触发'),
              h('p', null, latestAudit ? '上次抽检于 ' + fmtTime(latestAudit.createdAt) + '：抽查 ' + fmtCount(latestAudit.sampleSize) + ' 条，通过 ' + fmtCount(latestAudit.passed) + ' 条，' + fmtCount(latestAudit.flagged) + ' 条需复核（约 ' + fmtCount(latestAudit.tokens || 0) + ' token）。' : '还没有抽检记录。完成 AI 精炼后，点右侧按钮可随时检查一次。'),
              auditChecks.length ? h('details', { className: 'ag-audit-details' }, h('summary', null, '查看 ' + auditChecks.length + ' 条需复核的提示'), auditChecks.map((c, i) => h('div', { className: 'ag-audit-item', key: i }, h('strong', null, c.title || '一条记忆'), h('span', null, (c.issues || []).join('；') || '请对照原文复核。')))) : null,
              latestAudit && !auditChecks.length ? h('p', { className: 'ag-audit-ok' }, '本次样本没有标出需复核项；仍不代表全部记忆都正确。') : null
            ),
            h('div', { className: 'ag-delay' },
              h('input', { type: 'number', min: 3, max: 50, step: 1, value: auditDraft, 'aria-label': '每几轮 AI 精炼抽检一次', onChange: e => setAuditDraft(e.target.value) }),
              h('span', null, '轮'), h('button', { type: 'button', className: 'ag-btn ag-btn-ghost', disabled: busy === 'audit-every' || String(status.settings.auditEvery || 10) === String(auditDraft) || !Number.isFinite(Number(auditDraft)) || Number(auditDraft) < 3 || Number(auditDraft) > 50, onClick: () => update({ auditEvery: Number(auditDraft) }, 'audit-every') }, '应用'),
              h('button', { type: 'button', className: 'ag-btn ag-btn-primary-soft', disabled: busy === 'audit' || !status.enabled || !status.settings.autoRefine || !(usage.refineCalls > 0), title: '用当前选择的大脑模型抽检至多 3 条精炼记忆；会消耗一次云 token', onClick: auditNow }, h(Icon.spark, 14), busy === 'audit' ? '抽检中…' : '立即抽检'))) : null,
          h('div', { className: 'ag-setting-divider' }),
          h('div', { className: 'ag-setting-row' },
            h('div', { className: 'ag-setting-copy' }, h('strong', null, '隐私保护预检 · 敏感内容不自动上云'), h('p', null, '默认开启。待精炼的提问/回答、待整合证据、抽检样本只要命中“正式公文、真实名单、健康/病历”等敏感主题，或发现密钥、邮箱、手机号等，就暂停对应的云请求，只在本机轻量留档或保留已有记忆；你可在需要时手动关闭。它是关键词预检，不是完整脱敏、保密审查或准确率保证；正文里的隐私细节仍可能漏过，请勿把不宜外发的原文交给云模型。')),
            h(Toggle, { checked: status.settings.sensitiveGuard !== false, onChange: v => update({ sensitiveGuard: v }, 'guard'), disabled: busy === 'guard', label: '敏感内容自动暂停云整理' })),
          h('div', { className: 'ag-setting-divider' }),
          h('div', { className: 'ag-setting-row' },
            h('div', { className: 'ag-setting-copy' }, h('strong', null, '每轮结束后等待多少秒再整理'), h('p', null, '默认 10 秒。多给几秒能让最后的回复或工具结果落盘；同一对话又发来新消息时，会从这一轮结束重新计时。可填 3–120 秒。')),
            h('div', { className: 'ag-delay' }, h('input', { type: 'number', min: 3, max: 120, step: 1, value: delayDraft, 'aria-label': '自动整理延迟秒数', onChange: e => setDelayDraft(e.target.value) }), h('span', null, '秒'), h('button', { type: 'button', className: 'ag-btn ag-btn-ghost', disabled: busy === 'delay' || String(status.settings.delaySeconds) === String(delayDraft) || !Number.isFinite(Number(delayDraft)) || Number(delayDraft) < 3 || Number(delayDraft) > 120, onClick: () => update({ delaySeconds: Number(delayDraft) }, 'delay') }, '应用'))),
          h('div', { className: 'ag-setting-divider' }),
          h('div', { className: 'ag-setting-row' },
            h('div', { className: 'ag-setting-copy' }, h('strong', null, '阶段综合记忆'), h('p', null, insights ? '上次整理于 ' + fmtTime(insights.updatedAt) + '：综合了 ' + fmtCount(insights.refinedCount || insights.turnCount || 0) + ' 轮精炼记忆（本轮读了最近 ' + fmtCount(insights.covered || 0) + ' 轮），提炼出 ' + ((insights.patterns || []).length + (insights.preferences || []).length) + ' 条习惯/偏好线索和 ' + (insights.openThreads || []).length + ' 条未闭环线索。' + (insights.overview ? '当前阶段画像：' + insights.overview : '') : '还没有阶段综合记忆。开启 AI 精炼并累计到设定轮数后会自动生成；也可以现在手动触发一次，把已有精炼记忆归纳起来。')),
            h('button', { type: 'button', className: 'ag-btn ag-btn-primary-soft', disabled: busy === 'synth' || !status.enabled || !status.settings.autoRefine || !(usage.refineCalls > 0), title: !status.settings.autoRefine ? '先开启 AI 精炼并完成至少一轮精炼' : '立即把已有精炼记忆归纳为阶段综合记忆', onClick: synthesize }, h(Icon.spark, 14), busy === 'synth' ? '正在整合…' : '立即阶段整合')),
          h('div', { className: 'ag-setting-divider' }),
          h('div', { className: 'ag-setting-row' },
            h('div', { className: 'ag-setting-copy' }, h('strong', null, '最近一次自动整理'), h('p', null, latest ? [latest.status === 'done' ? '已完成' : latest.status === 'scheduled' ? '等待中（约 ' + Math.max(0, Math.ceil(((latest.dueAt || 0) - Date.now()) / 1000)) + ' 秒后）' : latest.status === 'running' ? '正在整理' : latest.status === 'failed' ? '失败' : latest.status === 'cancelled' ? '已取消' : latest.status === 'skipped' ? '已跳过' : latest.status, latest.status === 'done' ? ' · ' + (latest.turns || 0) + ' 轮 · ' + (latest.mode === 'refined' ? 'AI 精炼' : '轻量 · 0 token') : '', latest.error ? ' · ' + latest.error : '', latest.task && latest.status === 'failed' ? ' · ' + latest.task : ''].filter(Boolean).join('') : '开启大开关并完成一轮对话后，这里会显示结果。')),
            status.enabled && latest && (latest.status === 'failed' || latest.status === 'interrupted' || latest.status === 'cancelled') && latest.sessionId ? h('button', { type: 'button', className: 'ag-btn ag-btn-primary-soft', disabled: busy === 'retry', onClick: retry }, h(Icon.refresh, 14), busy === 'retry' ? '重试中…' : '重试上次整理') : null),
          h('div', { className: 'ag-usage-line' }, h(Icon.info, 14), h('span', null, '模型实际报告的用量：AI 精炼 ' + fmtCount(usage.refineCalls || 0) + ' 次，合计 ' + fmtCount(usage.refineTokens || 0) + ' token（未缓存输入 ' + fmtCount(usage.refineInputTokens || 0) + ' + 缓存命中 ' + fmtCount(usage.refineCacheReadTokens || 0) + ' + 输出 ' + fmtCount(usage.refineOutputTokens || 0) + '）；阶段整合 ' + fmtCount(usage.synthesisCalls || 0) + ' 次，合计 ' + fmtCount(usage.synthesisTokens || 0) + ' token（未缓存输入 ' + fmtCount(usage.synthesisInputTokens || 0) + ' + 缓存命中 ' + fmtCount(usage.synthesisCacheReadTokens || 0) + ' + 输出 ' + fmtCount(usage.synthesisOutputTokens || 0) + '）；质量抽检 ' + fmtCount(usage.auditCalls || 0) + ' 次，合计 ' + fmtCount(auditTokens) + ' token（未缓存输入 ' + fmtCount(usage.auditInputTokens || 0) + ' + 缓存命中 ' + fmtCount(usage.auditCacheReadTokens || 0) + ' + 输出 ' + fmtCount(usage.auditOutputTokens || 0) + '）；待办检测 ' + fmtCount(usage.checkCalls || 0) + ' 次，合计 ' + fmtCount(checkTokens) + ' token（未缓存输入 ' + fmtCount(usage.checkInputTokens || 0) + ' + 缓存命中 ' + fmtCount(usage.checkCacheReadTokens || 0) + ' + 输出 ' + fmtCount(usage.checkOutputTokens || 0) + '）。失败重试：精炼 ' + fmtCount(usage.refineFailed || 0) + ' 次，阶段 ' + fmtCount(usage.synthesisFailed || 0) + ' 次，抽检 ' + fmtCount(usage.auditFailed || 0) + ' 次，待办检测 ' + fmtCount(usage.checkFailed || 0) + ' 次；隐私预检暂停上云：精炼 ' + fmtCount(usage.refinePrivacyPaused || 0) + ' 次，阶段 ' + fmtCount(usage.synthesisPrivacyPaused || 0) + ' 次，抽检 ' + fmtCount(usage.auditPrivacyPaused || 0) + ' 次，待办检测 ' + fmtCount(usage.checkPrivacyPaused || 0) + ' 次。合计来自模型报告的 totalTokens；缓存命中通常比未缓存输入便宜。这里只统计本插件主动调用，不等于整日账单。')),
          h('div', { className: 'ag-settings-foot' }, h(Icon.lock, 14), h('span', null, '四册与备份只保存在这台电脑：', h('code', null, status.docsDir || '本地数据目录'), '；旧版放在同级的 backups 文件夹。开启云精炼后，单轮节选（通常为提问与最终回答各至多约 1600 字的压缩节选）与已确认规则会发给所选模型；阶段整合发送最近至多 16 轮精炼记忆、旧阶段摘要与反馈状态；抽检发送至多 3 条原始问答节选和对应归纳，不发送整本三册。你点「检测」时，只把未命中隐私预检的待办文字和至多 24 条本地脱敏、通过预检的对话节选发给所选模型；不发送整本三册，也不登录或连接淘宝、微信等外部平台账号，检测结果只来自本插件已保存的对话。默认的隐私预检会暂停命中敏感主题的请求，常见密钥、邮箱、手机号会被遮蔽；但关键词与正则不是完整保险，仍不宜把正式公文、真实名单、病历或凭据原文交给云模型，必要时请关闭总开关或云精炼。'))
        ) : null
      )
    }
    function GrowthPanel() {
      const [status, setStatus] = useState(null)
      const [statusErr, setStatusErr] = useState('')
      const [tab, setTab] = useState('todo')
      const [doc, setDoc] = useState({ meta: null, content: '' })
      const [loadingDoc, setLoadingDoc] = useState(true)
      const [dirty, setDirty] = useState(false)
      const [editing, setEditing] = useState(false)
      const [docErr, setDocErr] = useState('')
      const [saving, setSaving] = useState(false)
      const [detecting, setDetecting] = useState(false)
      const [toggling, setToggling] = useState(false)
      const [toast, setToast] = useState('')
      const [tick, setTick] = useState(Date.now())
      const ref = useRef({ tab, dirty, meta: null, req: 0, toastTimer: null, mounted: true, detecting: false })
      ref.current.tab = tab; ref.current.dirty = dirty
      const showToast = useCallback((msg) => { setToast(msg); if (ref.current.toastTimer) clearTimeout(ref.current.toastTimer); ref.current.toastTimer = setTimeout(() => { if (ref.current.mounted) setToast('') }, 3200) }, [])
      const refreshStatus = useCallback(async () => {
        try { const s = await api('status'); if (!ref.current.mounted) return; setStatus(s); setStatusErr(''); ref.current.status = s; return s } catch (e) { if (ref.current.mounted) setStatusErr(e.message); return null }
      }, [])
      const loadDoc = useCallback(async (id, silent) => {
        const my = ++ref.current.req
        if (!silent) { setLoadingDoc(true); setDocErr(''); }
        try { const d = await api('getDoc', { id }); if (!ref.current.mounted || my !== ref.current.req) return; setDoc(d); ref.current.meta = d.meta; setDirty(false); setEditing(e => Boolean(e)); setDocErr('') }
        catch (e) { if (my === ref.current.req && ref.current.mounted) setDocErr(e.message) }
        finally { if (my === ref.current.req && ref.current.mounted) setLoadingDoc(false) }
      }, [])
      useEffect(() => {
        ref.current.mounted = true
        refreshStatus().then(s => { if (s) loadDoc('todo') })
        return () => { ref.current.mounted = false; if (ref.current.toastTimer) clearTimeout(ref.current.toastTimer) }
      }, [refreshStatus, loadDoc])
      useEffect(() => {
        const iv = setInterval(async () => {
          setTick(Date.now())
          const s = await refreshStatus()
          if (s && ref.current.tab !== 'sync' && !ref.current.dirty && ref.current.meta) {
            const live = s.docs[ref.current.tab]
            if (live && live.rev !== ref.current.meta.rev) loadDoc(ref.current.tab, true)
          }
        }, status && status.enabled ? 1800 : 5000)
        return () => clearInterval(iv)
      }, [refreshStatus, loadDoc, status && status.enabled])
      useEffect(() => {
        const onKey = (e) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's' && editing && dirty && !saving) { e.preventDefault(); saveDoc() } }
        window.addEventListener('keydown', onKey); return () => window.removeEventListener('keydown', onKey)
      })
      useEffect(() => { if (!toast && ref.current.toastTimer) { clearTimeout(ref.current.toastTimer); ref.current.toastTimer = null } }, [toast])
      const toggleMaster = async () => {
        if (!status || toggling) return
        setToggling(true); setDocErr('')
        try { const s = await api('setEnabled', { enabled: !status.enabled }); setStatus(s); window.dispatchEvent(new CustomEvent('dsh-ai-growth-sync')); showToast(s.enabled ? '自动沉淀已开启：下一轮结束后约 10 秒开始整理' : '自动沉淀已关闭：已停止写入与规则注入') }
        catch (e) { setStatusErr(e.message) } finally { setToggling(false) }
      }
      const switchTab = (id) => {
        if (id === tab) return
        if (detecting) { showToast('检测还在进行：完成后会回到清单查看依据，先不切换模块'); return }
        if (dirty && !window.confirm('当前档案有未保存的修改，切换页面会丢弃它们。确定切换吗？')) return
        setTab(id); setEditing(false); setDirty(false); setDocErr('')
        if (id !== 'sync') loadDoc(id, false)
        else refreshStatus()
      }
      const reload = () => {
        if (detecting) { showToast('检测还在进行，等结果出来后再重新载入'); return }
        if (dirty && !window.confirm('放弃这份档案里尚未保存的修改，重新读取本地文件？')) return
        setEditing(false); loadDoc(tab, false); if (tab === 'rules' || tab === 'todo') refreshStatus()
      }
      const saveDoc = async () => {
        if (!dirty || saving) return
        setSaving(true); setDocErr('')
        try { const v = await api('saveDoc', { id: tab, content: doc.content, expectedRev: doc.meta.rev }); const m = Object.assign({}, doc.meta, v.meta); setDoc(d => Object.assign({}, d, { meta: m })); ref.current.meta = m; setDirty(false); setEditing(false); showToast('已保存 r' + m.rev + '，旧版本已备份'); await refreshStatus() }
        catch (e) { setDocErr(e.message) } finally { setSaving(false) }
      }
      const detectTodos = async () => {
        if (ref.current.detecting || detecting || editing || dirty || saving || loadingDoc) return
        const m = ref.current.meta
        if (!m || ref.current.tab !== 'todo') return
        ref.current.detecting = true
        setDetecting(true); setDocErr(''); showToast('开始检测：正在用你在 DSH 里配置的模型核对最近的脱敏对话；单次最长约 2 分钟，失败会自动重试一次…')
        try {
          const r = await api('checkTodos', { expectedRev: m.rev })
          if (!ref.current.mounted) return
          if (ref.current.tab === 'todo') {
            setDoc(d => Object.assign({}, d, { meta: r.meta || d.meta, content: r.content ?? d.content }))
            ref.current.meta = r.meta || ref.current.meta
            setDirty(false); setEditing(false); setDocErr('')
          }
          await refreshStatus()
          const rep = r.report || {}
          const n = Number(rep.applied || 0)
          if (rep.error) showToast('检测未完成：' + rep.error.slice(0, 46) + '，详情见清单顶部')
          else if (n > 0) showToast('检测完成：已依据你本人原话中确认的完成依据自动勾选 ' + n + ' 项待办，依据已展示')
          else if (rep.note) showToast('检测完成：' + rep.note.slice(0, 44))
          else showToast('检测完成：没有足够确证，这次没有勾选任何待办；可展开原因查看')
        } catch (e) {
          if (ref.current.mounted) {
            setDocErr('检测没有完成：' + (e.message || String(e)))
            showToast('检测没有完成：' + (e.message || String(e)))
            await refreshStatus()
          }
        } finally {
          ref.current.detecting = false
          if (ref.current.mounted) setDetecting(false)
        }
      }
      const download = () => { if (doc.meta) downloadText(doc.meta.file, doc.content, 'text/markdown') }
      const copyLedger = async () => {
        const list = Object.values(status.sessions || {}).flatMap(s => s.turns || [])
        const text = list.map(t => (tab === 'memory' ? t.memory : t.experience)).filter(Boolean).join('\n')
        const ok = await copyText(text); showToast(ok ? '自动沉淀明细已复制' : '复制没有成功，请到下方档案里手动选择文字')
      }
      const sendFeedback = async (uid, kind) => {
        try {
          const r = await api('feedback', { uid, kind })
          await refreshStatus()
          if (!ref.current.dirty && (tab === 'memory' || tab === 'experience')) await loadDoc(tab, true)
          showToast(kind ? '已标记「' + (FEEDBACK_LABEL[kind] || kind) + '」，之后检索与自动归纳会尊重你的纠正' : '已撤销这条纠正，重新按普通记录处理')
          return r
        } catch (e) { showToast('标记没有保存：' + e.message); throw e }
      }
      const setTaskStatus = async (key, next) => {
        try {
          const r = await api('taskStatus', { key, status: next })
          await refreshStatus()
          if (!ref.current.dirty && tab === 'todo') await loadDoc('todo', true)
          showToast(next === 'done' ? '已确认完成，下次阶段整合不会再把它列为未闭环' : next === 'dismissed' ? '已标记不做了，不再作为待办提示' : '已恢复为待办候选')
          return r
        } catch (e) { showToast('待办状态没有保存：' + e.message); throw e }
      }
      if (!status) return h('div', { className: 'ag-root' }, h('style', null, CSS), h('div', { className: 'ag-boot' }, h('div', { className: 'ag-brandmark' }, h(Icon.sprout, 30)), h('h1', null, '上下文进化'), h('p', null, statusErr ? '没能连上本机插件服务：' + statusErr : '正在打开你的四册本地档案…'), statusErr ? h('button', { type: 'button', className: 'ag-btn ag-btn-primary', onClick: refreshStatus }, h(Icon.refresh, 15), '再试一次') : h('div', { className: 'ag-boot-dots' }, h('i'), h('i'), h('i'))))
      const s = status
      const settings = s.settings || {}
      const stats = s.stats || {}
      const base = s.baseline || {}
      const totalKnown = Number(base.turns || 0) + Number(stats.totalTurns || 0)
      const auto = AutoLedgerCompute(s, tab)
      const todoCandidates = auto.turns.reduce((a, t) => a + ((t.todos || []).length), 0)
      const ruleCandidates = auto.turns.reduce((a, t) => a + ((t.rules || []).length), 0)
      const latest = (s.jobs || [])[0]
      let jobPill
      if (!s.enabled) jobPill = h('div', { className: 'ag-job-idle' }, h('span', { className: 'ag-dot gray' }), '自动整理已暂停 · 不写入 · 不读取规则 · 不调用模型')
      else if (latest && latest.status === 'scheduled') { const remain = Math.max(0, Math.ceil(((latest.dueAt || 0) - Math.max(tick, Date.now())) / 1000)); jobPill = h('div', { className: 'ag-job-live' }, h('span', { className: 'ag-spinner' }), '已稳稳收到上轮 · 约 ', h('strong', null, remain + ' 秒'), '后整理进四册', h('span', { className: 'ag-job-sub' }, '期间可继续聊，不用等我确认')) }
      else if (latest && latest.status === 'running') jobPill = h('div', { className: 'ag-job-live' }, h('span', { className: 'ag-spinner' }), '正在整理上一轮…')
      else if (latest && latest.status === 'paused') jobPill = h('div', { className: 'ag-job-live paused' }, h('span', { className: 'ag-dot amber' }), '云端步骤已按隐私预检暂停 · 本机轻量记录已保留', latest.note ? h('span', { className: 'ag-job-sub' }, latest.note) : null)
      else if (latest && latest.status === 'failed') jobPill = h('div', { className: 'ag-job-live' }, h('span', { className: 'ag-dot red' }), '上次自动整理失败：' + (latest.error || '未知原因') + '。展开下方设置可重试。')
      else if (latest && latest.status === 'done') jobPill = h('div', { className: 'ag-job-live done' }, h(Icon.check, 15), '上轮已自动沉淀：' + (latest.turns || 0) + ' 轮 · ' + (latest.mode === 'refined' ? 'AI 精炼' + (latest.tokens ? ' · ' + fmtCount(latest.tokens) + ' token' : '') : '轻量模式 · 0 额外 token') + ' · ' + fmtClock(latest.finishedAt), latest.note ? h('span', { className: 'ag-job-sub' }, latest.note) : null)
      else jobPill = h('div', { className: 'ag-job-idle' }, h('span', { className: 'ag-dot green' }), '自动沉淀守候中 · 每轮结束后约 ' + (settings.delaySeconds || 10) + ' 秒自动整理')
      const docTabs = [{ id: 'todo', label: '待办清单' }, { id: 'rules', label: '对话规则' }, { id: 'memory', label: '对话记忆' }, { id: 'experience', label: '对话经验' }]
      const activeMeta = docTabs.find(t => t.id === tab)
      const ledger = (tab === 'memory' || tab === 'experience') && stats.totalTurns > 0 ? auto : null
      return h('div', { className: 'ag-root' },
        h('style', null, CSS),
        h('header', { className: 'ag-header' },
          h('div', { className: 'ag-brand' }, h('div', { className: 'ag-brandmark' }, h(Icon.sprout, 27)), h('div', null, h('h1', { className: 'ag-title' }, '上下文进化', h('span', { className: 'ag-title-tag' }, '本地档案')), h('p', { className: 'ag-tagline' }, '每聊一次，更懂你一点。把你的习惯、经验和未完成的事，稳稳收进四册。'))),
          h('div', { className: 'ag-header-right' }, h('span', { className: 'ag-local-pill', title: s.enabled && settings.autoRefine ? '四册保存在本机；单轮精炼、阶段整合和抽检会把节选发送给你选择的大模型' : '关闭云精炼时，四册与备份只保存在本机' }, h(Icon.lock, 13), s.enabled && settings.autoRefine ? '档案存本机 · 云整理按需发送节选' : '只存在这台电脑'), h('button', { type: 'button', className: 'ag-iconbtn', title: '刷新状态与档案', 'aria-label': '刷新状态与档案', onClick: async () => { await refreshStatus(); if (tab !== 'sync') loadDoc(tab, true) } }, h(Icon.refresh, 16)))),
        h('section', { className: 'ag-hero ' + (s.enabled ? 'is-on' : 'is-off'), 'aria-label': '上下文进化总开关' },
          h('div', { className: 'ag-hero-icon' }, h(Icon.power, 27)),
          h('div', { className: 'ag-hero-copy' },
            h('div', { className: 'ag-hero-eyebrow' }, s.enabled ? 'CONTEXT EVOLUTION · 正在沉淀' : 'CONTEXT EVOLUTION · 已待命'),
            h('h2', null, '自动沉淀', h('span', { className: 'ag-hero-state' }, s.enabled ? '已开启' : '已关闭')),
            h('p', null, s.enabled ? (settings.autoRefine ? '每轮结束后约 ' + (settings.delaySeconds || 10) + ' 秒，AI 先精炼这一轮；每 ' + (settings.synthesisEvery || 4) + ' 轮再做一次阶段整合，把经验沉淀进四册。不用时随时一键关闭。' : '每轮结束后约 ' + (settings.delaySeconds || 10) + ' 秒自动留档；当前只走轻量记录，开启下方 AI 精炼后才会主动理解与阶段归纳。') : '现在不写入任何记忆，不往 AI 的提示词里加规则，也不调用模型。想让它继续懂你时，打开就好。')),
          h('button', { type: 'button', role: 'switch', 'aria-checked': s.enabled ? 'true' : 'false', 'aria-label': '上下文进化总开关', className: 'ag-master ' + (s.enabled ? 'is-on' : ''), disabled: toggling, onClick: toggleMaster }, h('span', { className: 'ag-master-label' }, toggling ? '切换中…' : s.enabled ? '已开启' : '已关闭'), h('span', { className: 'ag-master-track' }, h('span', { className: 'ag-master-knob' }, h(Icon.power, 18)))),
          h('div', { className: 'ag-hero-foot' }, h('span', { className: 'ag-cost-pill' }, h('b', null, s.enabled && settings.autoRefine ? '进化引擎 · AI 精炼 + 定期阶段整合' : '轻量记录 · 0 额外整理 token')), h('span', { className: 'ag-cost-item' }, '规则注入：' + (s.enabled && settings.autoInject ? '开 · 约 ' + fmtCount((s.rulesDigest || '').length) + ' 字符' : '关')), h('span', { className: 'ag-cost-item' }, '最近关注：' + (s.enabled && settings.autoInject && s.focusDigest ? '约 ' + fmtCount(s.focusDigest.length) + ' 字符' : '暂无')), h('span', { className: 'ag-cost-item' }, 'AI 精炼：' + (s.enabled && settings.autoRefine ? '开 · 已用 ' + fmtCount(Number((s.usage || {}).refineTokens || 0) + Number((s.usage || {}).synthesisTokens || 0)) + ' token' : '关')))
        ),
        h('div', { className: 'ag-job ' + (s.enabled ? 'live' : 'idle') }, jobPill),
        statusErr ? h('div', { className: 'ag-alert ag-top-alert', role: 'alert' }, h(Icon.info, 16), h('span', null, '状态同步暂时断开：' + statusErr + '（本地记录仍保留）'), h('button', { type: 'button', className: 'ag-alert-btn', onClick: refreshStatus }, '重试')) : null,
        h('section', { className: 'ag-stats', 'aria-label': '上下文进化概览' },
          h('div', { className: 'ag-stat feature' }, h('span', { className: 'ag-stat-label' }, '已经记住的对话轮次'), h('div', { className: 'ag-stat-value' }, fmtCount(totalKnown), h('small', null, '轮')), h('span', { className: 'ag-stat-sub' }, base.turns ? '历史档案 ' + fmtCount(base.turns) + ' 轮 + 插件自动 ' + fmtCount(stats.totalTurns || 0) + ' 轮' : '插件自动累计 ' + fmtCount(stats.totalTurns || 0) + ' 轮')),
          h('div', { className: 'ag-stat' }, h('span', { className: 'ag-stat-label' }, '自动沉淀会话'), h('div', { className: 'ag-stat-value' }, fmtCount(stats.totalSessions || 0), h('small', null, '个')), h('span', { className: 'ag-stat-sub' }, stats.totalTurns ? '平均 ' + (stats.totalTurns / Math.max(1, stats.totalSessions)).toFixed(1) + ' 轮 / 会话' : '等你开启第一轮')),
          h('div', { className: 'ag-stat' }, h('span', { className: 'ag-stat-label' }, '新发现的待办候选'), h('div', { className: 'ag-stat-value' }, fmtCount(todoCandidates), h('small', null, '条')), h('span', { className: 'ag-stat-sub' }, '自动提取 · 需你确认')),
          h('div', { className: 'ag-stat' }, h('span', { className: 'ag-stat-label' }, 'AI 精炼 / 轻量经验'), h('div', { className: 'ag-stat-value' }, fmtCount(stats.refinedTurns || 0), h('small', null, ' / ' + fmtCount(stats.heuristicTurns || 0))), h('span', { className: 'ag-stat-sub' }, ruleCandidates ? ruleCandidates + ' 条偏好候选待确认' : '四册实时同步'))),
        h('nav', { className: 'ag-tabs', role: 'tablist', 'aria-label': '五个功能模块' },
          TABS.map(t => h('button', { key: t.id, type: 'button', role: 'tab', 'aria-selected': tab === t.id ? 'true' : 'false', className: 'ag-tab ' + (tab === t.id ? 'active' : ''), onClick: () => switchTab(t.id) },
            h('span', { className: 'ag-tab-no' }, t.no),
            h('span', { className: 'ag-tab-text' }, h('strong', null, t.label), h('small', null, t.hint)),
            t.id === 'memory' || t.id === 'experience' ? (stats.totalTurns ? h('span', { className: 'ag-tab-badge' }, fmtCount(stats.totalTurns)) : null) : t.id === 'sync' && s.sync.batches ? h('span', { className: 'ag-tab-badge' }, s.sync.batches) : null))),
      tab === 'sync' ? h(SyncPanel, { status: s, toast, setToast: showToast, onRefresh: refreshStatus }) : h(MdPanel, { id: tab, meta: doc.meta || s.docs[tab], content: doc.content, dirty, loading: loadingDoc, editing, error: docErr, saving, detecting, onDetect: detectTodos, detectBlocked: !s.enabled ? '请先勾选「懂你」总开关（面板顶部或输入条），再检测待办完成情况' : (!settings.provider || !settings.model) ? '请先在「上下文进化」的引擎设置里选择一个总结模型，再检测待办完成情况' : (tab === 'todo' && !loadingDoc && doc.content && !parseTodoMarkdown(doc.content).pending.length) ? '当前没有未完成的待办，无需检测' : '', checkReport: s.todoCheck || null, onEdit: () => { setEditing(true); setDocErr('') }, onCancel: () => { if (dirty && !window.confirm('放弃尚未保存的修改？')) return; setEditing(false); setDirty(false); loadDoc(tab, true) }, onChange: v => { setDoc(d => Object.assign({}, d, { content: v })); setDirty(true); setDocErr('') }, onSave: saveDoc, onReload: reload, onDownload: download, autoLedger: ledger, onCopyLedger: copyLedger, taskItems: s.taskItems || [], feedbackStats: s.feedbackStats || {}, onFeedback: sendFeedback, onTaskStatus: setTaskStatus, onToast: showToast, onTodoResult: v => { setDoc(d => Object.assign({}, d, { meta: v.meta || d.meta, content: v.content ?? d.content })); setDirty(false); setDocErr(''); refreshStatus() } }),
        h(SettingsPanel, { status: s, onRefresh: refreshStatus }),
        h('footer', { className: 'ag-footer' }, h('span', null, '上下文进化 · v0.6.2 · 四册与备份都在本机 · 可勾选待办、输入条双开关、按本人原话核对检测'), h('span', null, '记忆是参考，不是命令；AI 归纳的偏好先当候选，正式规则由你确认。')),
        h(Toast, { text: toast })
      )
    }
    const CSS = `
.ag-root { box-sizing:border-box; height:100%; min-height:0; overflow-y:auto; padding:26px 30px 38px; background:var(--dsw-alias-bg-base,#f7f8fa); color:var(--dsw-alias-label-primary,#17212b); font-family:inherit; font-size:14px; line-height:1.55; container-type:inline-size; scroll-behavior:smooth; }
.ag-root *, .ag-root *::before, .ag-root *::after { box-sizing:border-box; }
.ag-root button { font-family:inherit; }
.ag-root button:focus-visible, .ag-root textarea:focus-visible, .ag-root select:focus-visible, .ag-root input:focus-visible, .ag-root [tabindex]:focus-visible { outline:2px solid #0f9f8f; outline-offset:2px; }
.ag-boot { max-width:420px; margin:12vh auto; text-align:center; display:flex; flex-direction:column; align-items:center; gap:8px; color:var(--dsw-alias-label-secondary,#64748b); }
.ag-boot h1 { margin:4px 0 0; font-size:22px; color:var(--dsw-alias-label-primary,#17212b); }
.ag-boot p { margin:0 0 10px; font-size:13px; overflow-wrap:anywhere; }
.ag-boot-dots { display:flex; gap:5px; } .ag-boot-dots i { width:6px; height:6px; border-radius:50%; background:#0f9f8f; animation:agpulse 1.1s infinite ease-in-out; } .ag-boot-dots i:nth-child(2){animation-delay:.16s} .ag-boot-dots i:nth-child(3){animation-delay:.32s}
@keyframes agpulse { 0%,100%{opacity:.25;transform:translateY(0)} 50%{opacity:1;transform:translateY(-3px)} }
.ag-header { display:flex; align-items:flex-start; justify-content:space-between; gap:16px; margin-bottom:18px; }
.ag-brand { display:flex; align-items:center; gap:14px; min-width:0; }
.ag-brandmark { flex:none; width:48px; height:48px; display:grid; place-items:center; border-radius:15px; color:#fff; background:linear-gradient(140deg,#0f9f8f,#087a70 70%,#0b635d); box-shadow:0 6px 16px rgba(15,159,143,.24); }
.ag-title { margin:0; font-size:23px; font-weight:750; letter-spacing:.015em; line-height:1.25; display:flex; align-items:center; gap:9px; flex-wrap:wrap; }
.ag-title-tag { font-size:10px; font-weight:600; letter-spacing:.07em; padding:3px 8px; border-radius:20px; color:#0f766e; background:color-mix(in srgb, #0f9f8f 12%, transparent); border:1px solid color-mix(in srgb, #0f9f8f 24%, transparent); }
.ag-tagline { margin:5px 0 0; font-size:13px; color:var(--dsw-alias-label-secondary,#64748b); }
.ag-header-right { display:flex; align-items:center; gap:8px; flex:none; }
.ag-local-pill { display:inline-flex; align-items:center; gap:5px; padding:5px 10px; border-radius:20px; border:1px solid var(--dsw-alias-border-l1,#e2e8f0); background:var(--dsw-alias-bg-layer-1,var(--dsw-alias-bg-base,#fff)); color:var(--dsw-alias-label-secondary,#64748b); font-size:11px; white-space:nowrap; }
.ag-iconbtn { width:30px; height:30px; display:grid; place-items:center; border-radius:8px; border:1px solid transparent; background:transparent; color:var(--dsw-alias-label-secondary,#64748b); cursor:pointer; }
.ag-iconbtn:hover { background:var(--dsw-alias-bg-layer-2,#eef2f6); color:var(--dsw-alias-label-primary,#17212b); }
.ag-btn { display:inline-flex; align-items:center; justify-content:center; gap:6px; height:34px; padding:0 13px; border-radius:9px; border:1px solid transparent; font-size:12.5px; font-weight:600; cursor:pointer; white-space:nowrap; transition:background .15s,border-color .15s,transform .1s; }
.ag-btn:active:not(:disabled) { transform:translateY(1px); }
.ag-btn:disabled { opacity:.45; cursor:default; }
.ag-btn-primary { background:linear-gradient(135deg,#0f9f8f,#0a8378); color:#fff; box-shadow:0 2px 8px rgba(15,159,143,.22); }
.ag-btn-primary:hover:not(:disabled) { filter:brightness(1.05); }
.ag-btn-primary-soft { background:color-mix(in srgb, #0f9f8f 10%, var(--dsw-alias-bg-layer-1,#fff)); color:#0f8578; border-color:color-mix(in srgb, #0f9f8f 24%, transparent); }
.ag-btn-primary-soft:hover:not(:disabled) { background:color-mix(in srgb, #0f9f8f 16%, var(--dsw-alias-bg-layer-1,#fff)); }
.ag-btn-ghost { background:transparent; color:var(--dsw-alias-label-secondary,#64748b); border-color:var(--dsw-alias-border-l1,#e2e8f0); }
.ag-btn-ghost:hover:not(:disabled) { background:var(--dsw-alias-bg-layer-2,#eef2f6); color:var(--dsw-alias-label-primary,#17212b); }
.ag-hero { position:relative; display:grid; grid-template-columns:auto minmax(0,1fr) auto; align-items:center; gap:16px 18px; padding:24px 26px 20px; border-radius:20px; border:1px solid var(--dsw-alias-border-l1,#e2e8f0); overflow:hidden; transition:background .3s,border-color .3s,box-shadow .3s; }
.ag-hero.is-on { background:linear-gradient(118deg, color-mix(in srgb,#0f9f8f 15%, var(--dsw-alias-bg-layer-1,#fff)) 0%, var(--dsw-alias-bg-layer-1,#fff) 52%, color-mix(in srgb,#f59e0b 12%, var(--dsw-alias-bg-layer-1,#fff)) 100%); border-color:color-mix(in srgb,#0f9f8f 34%, var(--dsw-alias-border-l1,#e2e8f0)); box-shadow:0 8px 26px rgba(15,159,143,.09); }
.ag-hero.is-off { background:var(--dsw-alias-bg-layer-1,#f1f4f6); border-color:var(--dsw-alias-border-l1,#e2e8f0); }
.ag-hero.is-on::after { content:''; position:absolute; right:-46px; top:-70px; width:230px; height:230px; border-radius:50%; background:radial-gradient(circle, color-mix(in srgb,#0f9f8f 16%, transparent), transparent 68%); pointer-events:none; }
.ag-hero-icon { width:56px; height:56px; display:grid; place-items:center; border-radius:17px; background:var(--dsw-alias-bg-layer-1,#fff); border:1px solid var(--dsw-alias-border-l1,#e2e8f0); color:#94a3b8; box-shadow:0 3px 8px rgba(15,23,42,.04); transition:color .25s,background .25s; }
.ag-hero.is-on .ag-hero-icon { color:#0f9f8f; border-color:color-mix(in srgb,#0f9f8f 26%, transparent); background:color-mix(in srgb,#0f9f8f 9%, var(--dsw-alias-bg-layer-1,#fff)); }
.ag-hero-eyebrow { font-size:10px; font-weight:700; letter-spacing:.14em; color:#0f8578; margin-bottom:3px; }
.ag-hero.is-off .ag-hero-eyebrow { color:var(--dsw-alias-label-secondary,#64748b); }
.ag-hero-copy h2 { margin:0; font-size:22px; line-height:1.3; font-weight:750; display:flex; align-items:center; gap:10px; flex-wrap:wrap; }
.ag-hero-state { display:inline-flex; align-items:center; padding:3px 10px; border-radius:20px; font-size:11px; font-weight:650; background:rgba(100,116,139,.12); color:var(--dsw-alias-label-secondary,#64748b); }
.ag-hero.is-on .ag-hero-state { background:rgba(15,159,143,.14); color:#0f8578; }
.ag-hero-copy p { margin:6px 0 0; font-size:13px; color:var(--dsw-alias-label-secondary,#64748b); max-width:640px; }
.ag-hero-foot { grid-column:1 / -1; display:flex; align-items:center; flex-wrap:wrap; gap:6px 8px; padding-top:2px; }
.ag-cost-pill { display:inline-flex; align-items:center; padding:3px 9px; border-radius:20px; font-size:11px; font-weight:600; color:#0f766e; background:color-mix(in srgb,#0f9f8f 10%, transparent); }
.ag-cost-pill b { font-weight:700; }
.ag-cost-item { font-size:11px; color:var(--dsw-alias-label-secondary,#64748b); padding:2px 8px; border-radius:20px; border:1px solid var(--dsw-alias-border-l1,#e2e8f0); background:color-mix(in srgb,var(--dsw-alias-bg-layer-1,#fff) 65%, transparent); }
.ag-master { position:relative; z-index:1; flex:none; display:flex; align-items:center; gap:12px; padding:6px 6px 6px 16px; border:1px solid var(--dsw-alias-border-l2,#d6dee7); border-radius:60px; background:var(--dsw-alias-bg-layer-1,#fff); color:var(--dsw-alias-label-secondary,#64748b); cursor:pointer; box-shadow:0 3px 12px rgba(15,23,42,.05); transition:border-color .2s,background .2s,box-shadow .2s; }
.ag-master-label { font-size:13px; font-weight:700; min-width:42px; text-align:right; }
.ag-master-track { position:relative; width:92px; height:48px; border-radius:30px; background:#cbd5e1; transition:background .25s; box-shadow:inset 0 1px 4px rgba(15,23,42,.14); }
.ag-master-knob { position:absolute; top:4px; left:4px; width:40px; height:40px; border-radius:50%; display:grid; place-items:center; background:#fff; color:#64748b; box-shadow:0 2px 6px rgba(15,23,42,.22); transition:transform .25s cubic-bezier(.34,1.3,.64,1),color .25s; }
.ag-master.is-on { border-color:rgba(15,159,143,.45); color:#0f766e; background:color-mix(in srgb,#0f9f8f 7%, var(--dsw-alias-bg-layer-1,#fff)); box-shadow:0 4px 16px rgba(15,159,143,.18); }
.ag-master.is-on .ag-master-track { background:linear-gradient(135deg,#16b3a1,#0c8b7d); }
.ag-master.is-on .ag-master-knob { transform:translateX(44px); color:#0f9f8f; }
.ag-master:hover:not(:disabled) .ag-master-tracck { filter:brightness(1.05); }
.ag-master:disabled { cursor:default; opacity:.7; }
.ag-job { display:flex; align-items:center; gap:8px; flex-wrap:wrap; margin:10px 2px 14px; min-height:22px; font-size:12px; color:var(--dsw-alias-label-secondary,#64748b); }
.ag-job-live { display:flex; align-items:center; gap:7px; flex-wrap:wrap; color:var(--dsw-alias-label-primary,#17212b); }
.ag-job-live.done { color:#0f766e; }
.ag-job-sub { color:var(--dsw-alias-label-secondary,#64748b); font-size:11.5px; }
.ag-dot { display:inline-block; width:7px; height:7px; border-radius:50%; flex:none; }
.ag-dot.green { background:#10b981; box-shadow:0 0 0 3px rgba(16,185,129,.13); } .ag-dot.amber { background:#f59e0b; } .ag-dot.red { background:#ef4444; } .ag-dot.gray { background:#94a3b8; }
.ag-spinner { width:11px; height:11px; border-radius:50%; border:2px solid rgba(15,159,143,.22); border-top-color:#0f9f8f; animation:agspin .8s linear infinite; flex:none; }
@keyframes agspin { to { transform:rotate(360deg); } }
.ag-alert { display:flex; align-items:flex-start; gap:8px; padding:10px 12px; margin:10px 0; border-radius:10px; border:1px solid color-mix(in srgb,var(--dsw-alias-state-error-primary,#dc2626) 32%, transparent); background:color-mix(in srgb,var(--dsw-alias-state-error-primary,#dc2626) 7%, var(--dsw-alias-bg-layer-1,#fff)); color:var(--dsw-alias-state-error-primary,#b91c1c); font-size:12.5px; line-height:1.55; overflow-wrap:anywhere; }
.ag-alert > svg { flex:none; margin-top:2px; }
.ag-alert > span { flex:1; min-width:0; }
.ag-alert-btn { flex:none; border:1px solid currentColor; color:inherit; background:transparent; border-radius:6px; padding:2px 8px; font-size:11.5px; cursor:pointer; }
.ag-top-alert { margin:-4px 0 12px; }
.ag-stats { display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:10px; margin-bottom:16px; }
.ag-stat { display:flex; flex-direction:column; gap:2px; padding:13px 15px 12px; border-radius:13px; border:1px solid var(--dsw-alias-border-l1,#e2e8f0); background:var(--dsw-alias-bg-layer-1,#fff); min-width:0; }
.ag-stat.feature { background:linear-gradient(140deg, color-mix(in srgb,#0f9f8f 9%, var(--dsw-alias-bg-layer-1,#fff)), var(--dsw-alias-bg-layer-1,#fff)); border-color:color-mix(in srgb,#0f9f8f 24%, var(--dsw-alias-border-l1,#e2e8f0)); }
.ag-stat-label { font-size:11.5px; color:var(--dsw-alias-label-secondary,#64748b); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.ag-stat-value { font-size:25px; line-height:1.3; font-weight:750; letter-spacing:-.01em; font-variant-numeric:tabular-nums; color:var(--dsw-alias-label-primary,#17212b); }
.ag-stat.feature .ag-stat-value { color:#0f766e; }
.ag-stat-value small { font-size:11px; font-weight:600; margin-left:2px; letter-spacing:0; color:var(--dsw-alias-label-secondary,#64748b); }
.ag-stat-sub { font-size:10.5px; color:var(--dsw-alias-label-secondary,#64748b); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.ag-tabs { display:flex; align-items:stretch; gap:4px; padding:4px; border-radius:14px; background:var(--dsw-alias-bg-layer-2,#eef2f6); margin-bottom:14px; overflow-x:auto; scrollbar-width:thin; }
.ag-tab { position:relative; flex:1; min-width:128px; display:flex; align-items:center; gap:9px; text-align:left; padding:9px 11px; border:1px solid transparent; border-radius:10px; background:transparent; color:var(--dsw-alias-label-secondary,#64748b); cursor:pointer; transition:background .15s,color .15s,box-shadow .15s; }
.ag-tab:hover { color:var(--dsw-alias-label-primary,#17212b); background:color-mix(in srgb,var(--dsw-alias-bg-layer-1,#fff) 55%, transparent); }
.ag-tab.active { color:var(--dsw-alias-label-primary,#17212b); background:var(--dsw-alias-bg-layer-1,#fff); border-color:var(--dsw-alias-border-l1,#e2e8f0); box-shadow:0 2px 7px rgba(15,23,42,.06); }
.ag-tab-no { flex:none; display:grid; place-items:center; width:28px; height:28px; border-radius:8px; font-size:10.5px; font-weight:750; letter-spacing:.02em; font-variant-numeric:tabular-nums; color:var(--dsw-alias-label-secondary,#64748b); background:color-mix(in srgb,#64748b 9%, transparent); }
.ag-tab.active .ag-tab-no { color:#0f8578; background:rgba(15,159,143,.13); }
.ag-tab-text { display:flex; flex-direction:column; gap:1px; min-width:0; flex:1; }
.ag-tab-text strong { font-size:13px; font-weight:650; white-space:nowrap; line-height:1.35; }
.ag-tab-text small { font-size:10px; color:var(--dsw-alias-label-secondary,#64748b); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; line-height:1.35; }
.ag-tab.active .ag-tab-text strong { color:#0f766e; }
.ag-tab-badge { flex:none; min-width:19px; height:19px; padding:0 5px; display:grid; place-items:center; border-radius:20px; background:rgba(15,159,143,.12); color:#0f766e; font-size:10px; font-weight:700; font-variant-numeric:tabular-nums; }
.ag-panel { border:1px solid var(--dsw-alias-border-l1,#e2e8f0); border-radius:17px; background:var(--dsw-alias-bg-layer-1,#fff); overflow:hidden; box-shadow:0 3px 12px rgba(15,23,42,.035); }
.ag-panel-head { display:flex; align-items:flex-start; justify-content:space-between; gap:14px; flex-wrap:wrap; padding:18px 20px 14px; }
.ag-panel-title-wrap { display:flex; align-items:center; gap:11px; min-width:0; }
.ag-panel-no { flex:none; display:grid; place-items:center; width:36px; height:36px; border-radius:10px; background:linear-gradient(140deg,rgba(15,159,143,.14),rgba(245,158,11,.1)); color:#0f766e; font-size:12px; font-weight:750; font-variant-numeric:tabular-nums; }
.ag-panel-title { margin:0; font-size:17px; font-weight:750; line-height:1.3; }
.ag-panel-sub { margin:2px 0 0; font-size:12px; color:var(--dsw-alias-label-secondary,#64748b); }
.ag-panel-actions { display:flex; align-items:center; flex-wrap:wrap; gap:7px; justify-content:flex-end; }
.ag-rev { font-size:11px; color:var(--dsw-alias-label-secondary,#64748b); font-variant-numeric:tabular-nums; margin-right:2px; }
.ag-doc-meta { display:flex; align-items:center; flex-wrap:wrap; gap:6px 8px; padding:8px 20px; border-top:1px solid var(--dsw-alias-border-l1,#e2e8f0); border-bottom:1px solid var(--dsw-alias-border-l1,#e2e8f0); background:color-mix(in srgb,var(--dsw-alias-bg-layer-2,#f8fafc) 55%, var(--dsw-alias-bg-layer-1,#fff)); font-size:11px; color:var(--dsw-alias-label-secondary,#64748b); }
.ag-sep { width:1px; height:10px; background:var(--dsw-alias-border-l2,#d6dee7); }
.ag-grow { flex:1; }
.ag-lockline { display:inline-flex; align-items:center; gap:4px; white-space:nowrap; }
.ag-paper { padding:20px 24px 26px; max-height:min(62vh, 780px); overflow-y:auto; background:var(--dsw-alias-bg-layer-1,#fff); }
.ag-skeleton { padding:26px 24px; display:flex; flex-direction:column; gap:13px; } .ag-skeleton span { display:block; height:13px; border-radius:6px; background:linear-gradient(90deg,var(--dsw-alias-bg-layer-2,#eef2f6) 20%,var(--dsw-alias-border-l1,#e2e8f0) 50%,var(--dsw-alias-bg-layer-2,#eef2f6) 80%); background-size:200% 100%; animation:shimmer 1.4s infinite linear; } @keyframes shimmer { to { background-position:-200% 0; } }
.ag-markdown { font-size:13.5px; line-height:1.8; color:var(--dsw-alias-label-primary,#1e293b); overflow-wrap:anywhere; }
.ag-md-h { margin:1.35em 0 .5em; font-weight:750; color:var(--dsw-alias-label-primary,#17212b); line-height:1.4; } .ag-md-h:first-child { margin-top:0; }
.ag-md-h1 { font-size:21px; letter-spacing:.01em; padding-bottom:10px; border-bottom:1px solid var(--dsw-alias-border-l1,#e2e8f0); }
.ag-md-h2 { font-size:16.5px; padding-left:10px; border-left:3px solid #0f9f8f; }
.ag-md-h3 { font-size:14.5px; color:#0f766e; } .ag-md-h4 { font-size:13.5px; } .ag-dark .ag-md-h3 { color:#5eead4; }
.ag-md-p { margin:.55em 0; } .ag-md-p strong, .ag-markdown li strong { font-weight:700; color:var(--dsw-alias-label-primary,#0f172a); }
.ag-md-list { margin:.45em 0; padding-left:1.4em; } .ag-md-list li { margin:.26em 0; padding-left:.12em; } .ag-md-list li::marker { color:#0f9f8f; }
.ag-task { list-style:none; margin-left:-1.05em; display:flex; align-items:flex-start; gap:7px; } .ag-task > span:last-child { min-width:0; }
.ag-check { flex:none; width:15px; height:15px; margin-top:4px; display:grid; place-items:center; border-radius:4px; border:1.5px solid #94a3b8; font-size:10px; font-weight:700; color:#fff; line-height:1; } .ag-check.done { background:#0f9f8f; border-color:#0f9f8f; }
.ag-md-quote { margin:.9em 0; padding:10px 14px; border-left:3px solid color-mix(in srgb,#0f9f8f 55%, transparent); border-radius:0 9px 9px 0; background:color-mix(in srgb,#0f9f8f 6%, var(--dsw-alias-bg-layer-1,#fff)); color:var(--dsw-alias-label-secondary,#475569); font-size:13px; }
.ag-inline-code { padding:1px 5px; border-radius:5px; background:var(--dsw-alias-bg-layer-2,#eef2f6); border:1px solid var(--dsw-alias-border-l1,#e2e8f0); font-family:'Cascadia Code',Consolas,monospace; font-size:.88em; color:#0f766e; }
.ag-md-pre { margin:.8em 0; padding:12px 14px; border-radius:10px; overflow-x:auto; background:var(--dsw-alias-bg-layer-2,#f1f5f9); border:1px solid var(--dsw-alias-border-l1,#e2e8f0); font-size:12px; line-height:1.6; } .ag-md-pre code { font-family:'Cascadia Code',Consolas,monospace; }
.ag-md-hr { border:0; height:1px; background:var(--dsw-alias-border-l1,#e2e8f0); margin:18px 0; }
.ag-table-wrap { margin:12px 0; overflow-x:auto; border:1px solid var(--dsw-alias-border-l1,#e2e8f0); border-radius:10px; }
.ag-md-table { width:100%; border-collapse:collapse; font-size:12.5px; line-height:1.6; min-width:420px; }
.ag-md-table th { text-align:left; padding:8px 11px; background:var(--dsw-alias-bg-layer-2,#f1f5f9); font-weight:700; color:var(--dsw-alias-label-primary,#17212b); border-bottom:1px solid var(--dsw-alias-border-l2,#d6dee7); white-space:nowrap; }
.ag-md-table td { padding:8px 11px; border-bottom:1px solid var(--dsw-alias-border-l1,#e2e8f0); vertical-align:top; } .ag-md-table tr:last-child td { border-bottom:0; }
.ag-markdown a { color:#0f8578; text-decoration:underline; text-underline-offset:2px; } .ag-markdown a:hover { color:#0b6e64; }
.ag-muted { color:var(--dsw-alias-label-secondary,#64748b); }
.ag-editor-wrap { padding:12px 14px 0; } .ag-editor { display:block; width:100%; min-height:500px; height:min(58vh,740px); resize:vertical; padding:16px 18px; border-radius:11px; border:1px solid var(--dsw-alias-border-l2,#d6dee7); background:var(--dsw-alias-bg-base,#fbfcfe); color:var(--dsw-alias-label-primary,#17212b); font-family:'Cascadia Code','Cascadia Mono',Consolas,'Microsoft YaHei',monospace; font-size:12.5px; line-height:1.7; tab-size:2; outline:none; transition:border-color .15s,box-shadow .15s; }
.ag-editor:focus { border-color:#0f9f8f; box-shadow:0 0 0 3px rgba(15,159,143,.12); }
.ag-editor-foot { display:flex; justify-content:space-between; gap:10px; flex-wrap:wrap; padding:9px 3px 10px; font-size:11px; color:var(--dsw-alias-label-secondary,#64748b); }
.ag-kbd { font-family:inherit; padding:1px 6px; border:1px solid var(--dsw-alias-border-l2,#d6dee7); border-radius:5px; background:var(--dsw-alias-bg-layer-2,#f1f5f9); font-size:10.5px; white-space:nowrap; }
.ag-ledger { border-bottom:1px solid var(--dsw-alias-border-l1,#e2e8f0); padding:11px 20px 13px; background:color-mix(in srgb,#0f9f8f 3.5%, var(--dsw-alias-bg-layer-1,#fff)); }
.ag-ledger-head { display:flex; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:8px; } .ag-ledger-title { display:inline-flex; align-items:center; gap:5px; font-size:12px; font-weight:700; color:#0f766e; } .ag-ledger-count { font-size:11px; color:var(--dsw-alias-label-secondary,#64748b); }
.ag-linkbtn { margin-left:auto; display:inline-flex; align-items:center; gap:4px; background:transparent; border:0; color:#0f8578; font-size:11px; cursor:pointer; padding:3px 5px; border-radius:5px; } .ag-linkbtn:hover { background:rgba(15,159,143,.09); }
.ag-ledger-list { display:flex; gap:9px; overflow-x:auto; padding-bottom:4px; scrollbar-width:thin; } .ag-ledger-item { flex:0 0 245px; padding:9px 11px; border-radius:10px; border:1px solid var(--dsw-alias-border-l1,#e2e8f0); background:var(--dsw-alias-bg-layer-1,#fff); } .ag-ledger-meta { display:flex; align-items:center; justify-content:space-between; gap:5px; margin-bottom:3px; } .ag-ledger-when { font-size:10px; color:var(--dsw-alias-label-secondary,#64748b); font-variant-numeric:tabular-nums; } .ag-mode-badge { font-size:9.5px; padding:1px 5px; border-radius:5px; background:rgba(100,116,139,.1); color:var(--dsw-alias-label-secondary,#64748b); white-space:nowrap; } .ag-mode-badge.refined { background:rgba(15,159,143,.12); color:#0f766e; }
.ag-ledger-item-title { font-size:12px; font-weight:650; margin-bottom:2px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; } .ag-ledger-text { font-size:11px; color:var(--dsw-alias-label-secondary,#64748b); display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden; line-height:1.55; }
.ag-ledger-chiprow { display:flex; flex-wrap:wrap; gap:3px; margin-top:5px; } .ag-mini-chip { font-size:9.5px; padding:1px 5px; border-radius:4px; } .ag-mini-chip.amber { background:rgba(245,158,11,.12); color:#b45309; } .ag-mini-chip.teal { background:rgba(15,159,143,.11); color:#0f766e; }
.ag-ledger-empty { display:flex; align-items:center; gap:6px; font-size:11.5px; color:var(--dsw-alias-label-secondary,#64748b); padding:3px 0; }
.ag-pill { display:inline-flex; align-items:center; gap:4px; padding:5px 10px; border-radius:20px; font-size:11px; white-space:nowrap; } .ag-pill.soft { background:rgba(15,159,143,.09); color:#0f766e; border:1px solid rgba(15,159,143,.16); }
.ag-sync-flow { display:flex; align-items:center; gap:10px; padding:13px 20px; border-top:1px solid var(--dsw-alias-border-l1,#e2e8f0); border-bottom:1px solid var(--dsw-alias-border-l1,#e2e8f0); background:color-mix(in srgb,#0f9f8f 3.5%, var(--dsw-alias-bg-layer-1,#fff)); flex-wrap:wrap; }
.ag-step { display:flex; align-items:center; gap:8px; min-width:0; } .ag-step-no { flex:none; width:24px; height:24px; border-radius:50%; display:grid; place-items:center; font-size:11px; font-weight:750; background:var(--dsw-alias-bg-layer-1,#fff); color:#0f766e; border:1px solid rgba(15,159,143,.3); } .ag-step strong { display:block; font-size:11.5px; font-weight:700; } .ag-step span:not(.ag-step-no) { display:block; font-size:10px; color:var(--dsw-alias-label-secondary,#64748b); } .ag-step-line { color:#94a3b8; display:flex; }
.ag-sync-grid { display:grid; grid-template-columns:1fr; gap:14px; padding:16px 20px 18px; }
.ag-sync-card { padding:16px 17px; border-radius:14px; border:1px solid var(--dsw-alias-border-l1,#e2e8f0); background:var(--dsw-alias-bg-base,#fafbfc); min-width:0; }
.ag-sync-card-head { display:flex; align-items:flex-start; justify-content:space-between; gap:12px; flex-wrap:wrap; margin-bottom:6px; } .ag-kicker { display:block; font-size:10px; font-weight:700; letter-spacing:.07em; color:#0f8578; margin-bottom:2px; } .ag-sync-card h3 { margin:0; font-size:14.5px; font-weight:750; }
.ag-sync-desc { margin:5px 0 10px; font-size:12px; color:var(--dsw-alias-label-secondary,#64748b); line-height:1.7; max-width:820px; }
.ag-prompt-box { border:1px solid var(--dsw-alias-border-l1,#e2e8f0); border-radius:10px; overflow:hidden; background:var(--dsw-alias-bg-layer-1,#fff); }
.ag-prompt-bar { display:flex; justify-content:space-between; gap:8px; flex-wrap:wrap; padding:6px 10px; font-size:10.5px; color:var(--dsw-alias-label-secondary,#64748b); background:var(--dsw-alias-bg-layer-2,#f1f5f9); border-bottom:1px solid var(--dsw-alias-border-l1,#e2e8f0); }
.ag-prompt-text { margin:0; padding:11px 12px; max-height:230px; overflow:auto; white-space:pre-wrap; overflow-wrap:anywhere; font-family:'Cascadia Mono',Consolas,'Microsoft YaHei',monospace; font-size:11.5px; line-height:1.68; color:var(--dsw-alias-label-primary,#334155); }
.ag-sync-input { display:block; width:100%; height:154px; resize:vertical; padding:11px 12px; border-radius:10px; border:1px solid var(--dsw-alias-border-l2,#d6dee7); background:var(--dsw-alias-bg-layer-1,#fff); color:var(--dsw-alias-label-primary,#17212b); font-family:'Cascadia Mono',Consolas,'Microsoft YaHei',monospace; font-size:11.5px; line-height:1.6; outline:none; } .ag-sync-input:focus { border-color:#0f9f8f; box-shadow:0 0 0 3px rgba(15,159,143,.11); }
.ag-success { display:flex; gap:8px; padding:10px 12px; margin-top:10px; border-radius:10px; border:1px solid rgba(16,185,129,.32); background:rgba(16,185,129,.07); color:#0f766e; font-size:12px; line-height:1.6; } .ag-success > svg { flex:none; margin-top:2px; } .ag-success strong { font-weight:700; } .ag-success-sub { font-size:11px; margin-top:2px; color:var(--dsw-alias-label-secondary,#475569); overflow-wrap:anywhere; }
.ag-sync-note { display:flex; gap:7px; margin-top:10px; font-size:11px; line-height:1.65; color:var(--dsw-alias-label-secondary,#64748b); } .ag-sync-note > svg { flex:none; margin-top:2px; }
.ag-archive-count { display:flex; align-items:center; gap:6px; padding:11px 20px; border-top:1px solid var(--dsw-alias-border-l1,#e2e8f0); font-size:11.5px; color:var(--dsw-alias-label-secondary,#64748b); flex-wrap:wrap; } .ag-archive-count strong { color:var(--dsw-alias-label-primary,#17212b); font-weight:650; }
.ag-settings { margin-top:16px; border:1px solid var(--dsw-alias-border-l1,#e2e8f0); border-radius:14px; background:var(--dsw-alias-bg-layer-1,#fff); overflow:hidden; }
.ag-settings-summary { display:flex; align-items:center; width:100%; gap:10px; padding:12px 16px; text-align:left; background:transparent; border:0; color:var(--dsw-alias-label-primary,#17212b); cursor:pointer; }
.ag-settings-summary:hover { background:var(--dsw-alias-bg-layer-2,#f8fafc); }
.ag-settings-icon { flex:none; width:30px; height:30px; display:grid; place-items:center; border-radius:9px; background:rgba(15,159,143,.09); color:#0f8578; } .ag-settings-heading { display:flex; flex-direction:column; gap:1px; flex:1; min-width:0; } .ag-settings-heading strong { font-size:12.5px; font-weight:650; } .ag-settings-heading span { font-size:11px; color:var(--dsw-alias-label-secondary,#64748b); } .ag-settings-chevron { font-size:11px; color:#0f8578; flex:none; }
.ag-settings-body { padding:4px 18px 16px; border-top:1px solid var(--dsw-alias-border-l1,#e2e8f0); }
.ag-setting-row { display:flex; align-items:flex-start; justify-content:space-between; gap:20px; padding:13px 0 4px; } .ag-setting-copy { min-width:0; flex:1; } .ag-setting-copy strong { font-size:12.5px; font-weight:650; display:block; margin-bottom:2px; } .ag-setting-copy p { margin:0; font-size:11.5px; color:var(--dsw-alias-label-secondary,#64748b); line-height:1.7; } .ag-setting-copy p strong { display:inline; font-weight:650; color:var(--dsw-alias-label-primary,#334155); }
.ag-setting-divider { height:1px; background:var(--dsw-alias-border-l1,#e2e8f0); margin:9px 0 0; }
.ag-toggle { flex:none; position:relative; width:46px; height:26px; margin-top:2px; border-radius:20px; border:1px solid var(--dsw-alias-border-l2,#cbd5e1); background:#e2e8f0; cursor:pointer; padding:0; transition:background .2s,border-color .2s; } .ag-toggle.is-on { background:#0f9f8f; border-color:#0f9f8f; } .ag-toggle-knob { position:absolute; top:2px; left:2px; width:20px; height:20px; border-radius:50%; background:#fff; box-shadow:0 1px 4px rgba(15,23,42,.22); transition:transform .2s cubic-bezier(.34,1.3,.64,1); } .ag-toggle.is-on .ag-toggle-knob { transform:translateX(20px); } .ag-toggle:disabled { opacity:.5; cursor:default; }
.ag-model-row { display:flex; align-items:center; flex-wrap:wrap; gap:7px; padding:10px 0 0; } .ag-model-row label { font-size:11.5px; font-weight:650; color:var(--dsw-alias-label-secondary,#475569); } .ag-select { flex:1; min-width:210px; max-width:420px; height:32px; padding:0 8px; border-radius:8px; border:1px solid var(--dsw-alias-border-l2,#d6dee7); background:var(--dsw-alias-bg-layer-1,#fff); color:var(--dsw-alias-label-primary,#17212b); font-family:inherit; font-size:12px; }
.ag-setting-hint { flex-basis:100%; margin:2px 0 0; font-size:10.5px; color:var(--dsw-alias-label-secondary,#64748b); line-height:1.65; } .ag-inline-error { font-size:11px; color:#b91c1c; }
.ag-subrow { margin-top:8px; padding:10px 12px; border-radius:12px; background:color-mix(in srgb,var(--dsw-alias-bg-layer-2,#f1f5f9) 58%, transparent); }
.ag-usage-line { display:flex; align-items:flex-start; gap:7px; margin-top:11px; padding:10px 12px; border-radius:10px; font-size:11px; line-height:1.7; color:var(--dsw-alias-label-secondary,#475569); background:color-mix(in srgb,var(--dsw-alias-bg-layer-2,#f1f5f9) 68%, transparent); border:1px solid var(--dsw-alias-border-l1,#e2e8f0); overflow-wrap:anywhere; } .ag-usage-line > svg { flex:none; margin-top:2px; }
.ag-delay { display:flex; align-items:center; gap:5px; flex:none; font-size:12px; color:var(--dsw-alias-label-secondary,#64748b); } .ag-delay input { width:60px; height:32px; padding:0 7px; border-radius:8px; border:1px solid var(--dsw-alias-border-l2,#d6dee7); background:var(--dsw-alias-bg-layer-1,#fff); color:var(--dsw-alias-label-primary,#17212b); font-family:inherit; font-size:12px; } .ag-delay .ag-btn { height:32px; padding:0 9px; }
.ag-settings-foot { display:flex; gap:6px; align-items:flex-start; margin-top:11px; padding-top:10px; border-top:1px dashed var(--dsw-alias-border-l1,#e2e8f0); font-size:10.5px; line-height:1.65; color:var(--dsw-alias-label-secondary,#64748b); overflow-wrap:anywhere; } .ag-settings-foot > svg { flex:none; margin-top:2px; } .ag-settings-foot code { font-family:'Cascadia Mono',Consolas,monospace; font-size:10px; padding:0 4px; border-radius:4px; background:var(--dsw-alias-bg-layer-2,#f1f5f9); color:var(--dsw-alias-label-secondary,#475569); }
.ag-footer { display:flex; justify-content:space-between; gap:8px 18px; flex-wrap:wrap; padding:16px 4px 0; font-size:10.5px; color:var(--dsw-alias-label-secondary,#64748b); }
.ag-local-msg { display:flex; align-items:flex-start; gap:7px; margin:8px 0 0; padding:9px 11px; border-radius:10px; border:1px solid color-mix(in srgb,#0f9f8f 38%,transparent); background:color-mix(in srgb,#14b8a6 10%,transparent); color:var(--dsw-alias-label-primary,#123a38); font-size:12px; line-height:1.65; } .ag-local-msg > svg { flex:none; margin-top:2px; color:#0f9f8f; }
.ag-setting-divider { height:1px; margin:11px 0; background:var(--dsw-alias-border-l1,#e2e8f0); opacity:.72; }
.ag-audit-row { align-items:flex-start; } .ag-audit-details { margin-top:7px; font-size:11px; line-height:1.65; color:var(--dsw-alias-label-secondary,#64748b); } .ag-audit-details summary { cursor:pointer; color:#0f766e; font-weight:600; width:max-content; max-width:100%; } .ag-audit-item { margin-top:7px; padding:8px 10px; border-radius:9px; border:1px solid color-mix(in srgb,#f59e0b 36%,transparent); background:color-mix(in srgb,#f59e0b 8%,transparent); display:flex; flex-direction:column; gap:2px; overflow-wrap:anywhere; } .ag-audit-item strong { color:var(--dsw-alias-label-primary,#1e293b); font-weight:600; } .ag-audit-ok { margin:6px 0 0; color:#0f766e; font-size:11px; }
.ag-toast { position:fixed; left:50%; bottom:28px; transform:translateX(-50%); z-index:80; display:flex; align-items:center; gap:6px; padding:10px 16px; border-radius:12px; background:#123a38; color:#eafffb; font-size:12.5px; font-weight:550; box-shadow:0 8px 26px rgba(15,23,42,.24); max-width:calc(100vw - 36px); animation:agtoast .22s ease-out; }
@keyframes agtoast { from { opacity:0; transform:translate(-50%,8px); } to { opacity:1; transform:translate(-50%,0); } }
@media (prefers-color-scheme:dark) { .ag-audit-details summary,.ag-audit-ok { color:#6ee7d6; } }
@media (prefers-color-scheme:dark) { .ag-md-h3 { color:#5eead4; } .ag-title-tag,.ag-cost-pill,.ag-tab.active .ag-tab-text strong,.ag-btn-primary-soft,.ag-ledger-title,.ag-linkbtn,.ag-kicker { color:#6ee7d6; } .ag-tab.active .ag-tab-no { color:#6ee7d6; } .ag-mini-chip.amber { color:#fbbf24; } .ag-max-hint { color:#fbbf24; } .ag-hero-eyebrow { color:#6ee7d6; } .ag-hero.is-on .ag-hero-state { color:#6ee7d6; } .ag-job-live.done { color:#6ee7d6; } .ag-mini-chip.teal { color:#6ee7d6; } .ag-pill.soft { color:#6ee7d6; } }
/* Five module accents: each chapter has its own colour so navigation is scannable at a glance. */
.ag-tab:nth-child(1) { --tab:#0ea5a0; --tab-rgb:14,165,160; --tab-ink:#0f766e; }
.ag-tab:nth-child(2) { --tab:#3b82f6; --tab-rgb:59,130,246; --tab-ink:#1d4ed8; }
.ag-tab:nth-child(3) { --tab:#8b5cf6; --tab-rgb:139,92,246; --tab-ink:#6d28d9; }
.ag-tab:nth-child(4) { --tab:#f59e0b; --tab-rgb:245,158,11; --tab-ink:#b45309; }
.ag-tab:nth-child(5) { --tab:#ec4899; --tab-rgb:236,72,153; --tab-ink:#be185d; }
.ag-tab { background:rgba(var(--tab-rgb),.075); border-color:rgba(var(--tab-rgb),.18); }
.ag-tab .ag-tab-no { color:var(--tab-ink); background:rgba(var(--tab-rgb),.16); box-shadow:inset 0 0 0 1px rgba(var(--tab-rgb),.18); font-weight:800; }
.ag-tab .ag-tab-text strong { color:var(--tab-ink); font-weight:720; }
.ag-tab .ag-tab-text small { color:color-mix(in srgb,var(--tab-ink) 55%,var(--dsw-alias-label-secondary,#64748b)); }
.ag-tab:hover { background:rgba(var(--tab-rgb),.14); border-color:rgba(var(--tab-rgb),.38); }
.ag-tab.active { background:linear-gradient(135deg,rgba(var(--tab-rgb),.29),rgba(var(--tab-rgb),.10) 68%,var(--dsw-alias-bg-layer-1,#fff)); border-color:rgba(var(--tab-rgb),.7); box-shadow:0 4px 14px rgba(var(--tab-rgb),.19),inset 0 0 0 1px rgba(var(--tab-rgb),.13); }
.ag-tab.active .ag-tab-no { color:#fff; background:var(--tab); box-shadow:0 3px 9px rgba(var(--tab-rgb),.36); }
.ag-tab.active .ag-tab-text strong { color:var(--tab-ink); font-weight:760; }
.ag-tab-badge { background:rgba(var(--tab-rgb),.17); color:var(--tab-ink); }
.ag-tab:focus-visible { outline:2px solid var(--tab); outline-offset:2px; }
.ag-dark .ag-tab:nth-child(1) { --tab-ink:#5eead4; } .ag-dark .ag-tab:nth-child(2) { --tab-ink:#93c5fd; } .ag-dark .ag-tab:nth-child(3) { --tab-ink:#c4b5fd; } .ag-dark .ag-tab:nth-child(4) { --tab-ink:#fcd34d; } .ag-dark .ag-tab:nth-child(5) { --tab-ink:#f9a8d4; }
/* Todo: a calm, native checklist. Markdown is still available through Edit archive. */
.ag-paper.ag-todo-paper { padding:20px 24px 22px; }
.ag-todo { max-width:880px; margin:0 auto; color:var(--dsw-alias-label-primary,#17212b); }
.ag-todo-top { margin-bottom:13px; }
.ag-todo-heading { display:flex; align-items:baseline; flex-wrap:wrap; gap:6px 11px; font-size:16px; font-weight:720; letter-spacing:.01em; }
.ag-todo-count { font-size:11px; font-weight:500; color:var(--dsw-alias-label-secondary,#64748b); letter-spacing:0; }
.ag-todo-progress { height:5px; border-radius:99px; margin-top:9px; overflow:hidden; background:color-mix(in srgb,var(--dsw-alias-border-l1,#e2e8f0) 80%,transparent); }
.ag-todo-progress > span { display:block; height:100%; border-radius:inherit; background:linear-gradient(90deg,#0ea5a0,#22c55e); transition:width .22s ease; }
.ag-todo-add { display:flex; align-items:center; gap:8px; margin:0 0 12px; }
.ag-todo-input { flex:1; min-width:0; height:38px; padding:0 12px; border-radius:10px; border:1px solid var(--dsw-alias-border-l2,#d6dee7); background:var(--dsw-alias-bg-base,#fbfcfe); color:var(--dsw-alias-label-primary,#17212b); font:inherit; font-size:13px; outline:none; transition:border-color .15s,box-shadow .15s; }
.ag-todo-input::placeholder { color:var(--dsw-alias-label-secondary,#64748b); opacity:.8; }
.ag-todo-input:focus { border-color:#0ea5a0; box-shadow:0 0 0 3px rgba(14,165,160,.14); }
.ag-todo-addbtn { flex:none; height:38px; padding:0 15px; border-radius:10px; border:1px solid rgba(14,165,160,.32); background:rgba(14,165,160,.11); color:#0b7c76; font:inherit; font-size:12.5px; font-weight:650; cursor:pointer; transition:background .15s,transform .1s; }
.ag-todo-addbtn:hover:not(:disabled) { background:rgba(14,165,160,.19); } .ag-todo-addbtn:active:not(:disabled) { transform:translateY(1px); }
.ag-todo-addbtn:disabled { opacity:.42; cursor:default; }
.ag-todo-list { list-style:none; margin:0; padding:0; display:flex; flex-direction:column; gap:5px; }
.ag-todo-item { display:flex; align-items:flex-start; gap:5px; padding:3px 6px 3px 5px; border-radius:9px; border:1px solid transparent; transition:background .15s,border-color .15s; }
.ag-todo-item:hover, .ag-todo-item:focus-within { background:color-mix(in srgb,var(--dsw-alias-bg-layer-2,#f1f5f9) 72%,transparent); border-color:var(--dsw-alias-border-l1,#e2e8f0); }
.ag-todo-label { flex:1; min-width:0; display:flex; align-items:flex-start; gap:11px; padding:4px 0; cursor:pointer; }
.ag-todo-check { appearance:none; -webkit-appearance:none; flex:none; position:relative; width:19px; height:19px; margin:2px 0 0; border-radius:6px; border:1.7px solid var(--dsw-alias-border-l2,#94a3b8); background:var(--dsw-alias-bg-layer-1,#fff); cursor:pointer; transition:border-color .15s,background .15s,box-shadow .15s; }
.ag-todo-check:hover:not(:disabled) { border-color:#0ea5a0; box-shadow:0 0 0 3px rgba(14,165,160,.11); }
.ag-todo-check:focus-visible { outline:2px solid #0ea5a0; outline-offset:2px; }
.ag-todo-check:checked { background:#0ea5a0; border-color:#0ea5a0; }
.ag-todo-check:checked::after { content:''; position:absolute; left:5px; top:1.5px; width:6px; height:10px; border:solid #fff; border-width:0 2px 2px 0; transform:rotate(45deg); }
.ag-todo-check:disabled { cursor:wait; opacity:.58; }
.ag-todo-text { min-width:0; font-size:13.5px; line-height:1.75; overflow-wrap:anywhere; }
.ag-todo-del { flex:none; width:26px; height:26px; margin-top:1px; border:0; border-radius:7px; background:transparent; color:var(--dsw-alias-label-secondary,#64748b); font:inherit; font-size:18px; line-height:1; cursor:pointer; opacity:.28; transition:opacity .15s,background .15s,color .15s; }
.ag-todo-item:hover .ag-todo-del, .ag-todo-item:focus-within .ag-todo-del { opacity:.86; }
.ag-todo-del:hover:not(:disabled) { color:#dc2626; background:rgba(220,38,38,.09); } .ag-todo-del:disabled { cursor:wait; opacity:.25; }
.ag-todo-item.is-done .ag-todo-text { color:var(--dsw-alias-label-secondary,#64748b); text-decoration:line-through; text-decoration-thickness:1px; text-decoration-color:color-mix(in srgb,var(--dsw-alias-label-secondary,#64748b) 60%,transparent); }
.ag-todo-empty { display:flex; align-items:center; gap:8px; padding:16px 10px; color:var(--dsw-alias-label-secondary,#64748b); font-size:12.5px; }
.ag-todo-done { margin-top:17px; padding-top:11px; border-top:1px dashed var(--dsw-alias-border-l1,#e2e8f0); }
.ag-todo-done-toggle { width:100%; display:flex; align-items:center; justify-content:space-between; padding:4px 5px 8px; border:0; background:transparent; color:var(--dsw-alias-label-secondary,#64748b); font:inherit; font-size:11.5px; font-weight:650; text-align:left; cursor:pointer; border-radius:6px; }
.ag-todo-done-toggle:hover { color:var(--dsw-alias-label-primary,#17212b); }
.ag-todo-caret { display:inline-block; font-size:14px; line-height:1; transform:rotate(-90deg); transition:transform .15s; } .ag-todo-caret.open { transform:rotate(0deg); }
.ag-todo-hint { margin:11px 0 0; font-size:10.5px; line-height:1.65; color:var(--dsw-alias-label-secondary,#64748b); }
.ag-todo-error { margin:0 0 12px; }
.ag-dark .ag-todo-addbtn { color:#5eead4; background:rgba(45,212,191,.13); border-color:rgba(45,212,191,.34); } .ag-dark .ag-todo-addbtn:hover:not(:disabled) { background:rgba(45,212,191,.21); }
/* Composer quick controls: label first, then a real square checkbox with a green check. */
.ag-detect-btn { padding:0 12px; color:var(--dsw-alias-label-primary,#065f46); background:linear-gradient(135deg,rgba(16,185,129,.20),rgba(20,184,166,.11)); border-color:rgba(20,184,166,.42); }
.ag-detect-btn:hover:not(:disabled) { background:linear-gradient(135deg,rgba(16,185,129,.30),rgba(20,184,166,.18)); border-color:rgba(45,212,191,.68); }
.ag-detect-btn > svg { flex:none; }
.ag-detect-spinner { flex:none; width:13px; height:13px; border-radius:50%; border:2px solid currentColor; border-right-color:transparent; animation:ag-detect-rotate .8s linear infinite; }
@keyframes ag-detect-rotate { to { transform:rotate(360deg); } }
.ag-detect-report { margin:0 0 13px; padding:11px 13px 10px; border-radius:12px; border:1px solid color-mix(in srgb,var(--dsw-alias-border-l2,#94a3b8) 62%,transparent); background:color-mix(in srgb,var(--dsw-alias-bg-layer-2,#f1f5f9) 62%,transparent); color:var(--dsw-alias-label-primary,#17212b); font-size:12px; line-height:1.65; }
.ag-detect-report.has-done { border-color:rgba(16,185,129,.36); background:linear-gradient(135deg,rgba(16,185,129,.10),rgba(16,185,129,.025)); }
.ag-detect-report.has-error { border-color:rgba(248,113,113,.38); }
.ag-detect-head { display:flex; align-items:center; justify-content:space-between; gap:6px 12px; flex-wrap:wrap; margin-bottom:5px; }
.ag-detect-title { display:flex; align-items:center; gap:6px; color:var(--dsw-alias-label-primary,#17212b); }
.ag-detect-title > svg { color:#10b981; flex:none; }
.ag-detect-title > strong { font-size:12.5px; font-weight:650; }
.ag-detect-when { font-size:10.5px; color:var(--dsw-alias-label-secondary,#64748b); }
.ag-detect-chips { display:flex; flex-wrap:wrap; gap:5px; }
.ag-detect-chip { padding:1px 7px; border-radius:999px; font-size:10.5px; font-weight:600; background:color-mix(in srgb,var(--dsw-alias-label-secondary,#64748b) 13%,transparent); color:var(--dsw-alias-label-secondary,#64748b); }
.ag-detect-chip.is-done { color:#059669; background:rgba(16,185,129,.13); }
.ag-detect-chip.is-uncertain,.ag-detect-chip.is-paused { color:#b45309; background:rgba(245,158,11,.13); }
.ag-detect-summary,.ag-detect-note { margin:4px 0 0; color:var(--dsw-alias-label-primary,#17212b); }
.ag-detect-note { color:var(--dsw-alias-label-secondary,#64748b); }
.ag-detect-error { display:flex; align-items:flex-start; gap:6px; margin:6px 0; padding:7px 9px; border-radius:8px; background:rgba(239,68,68,.10); color:var(--dsw-alias-state-error-primary,#b91c1c); }
.ag-detect-error > svg { flex:none; margin-top:3px; }
.ag-detect-closed { list-style:none; margin:9px 0 0; padding:0; display:flex; flex-direction:column; gap:7px; }
.ag-detect-closed > li { padding:8px 10px; border-radius:9px; background:color-mix(in srgb,var(--dsw-alias-bg-layer-1,#fff) 68%,transparent); border:1px solid rgba(16,185,129,.20); }
.ag-detect-task { display:flex; align-items:flex-start; gap:6px; font-weight:600; color:var(--dsw-alias-label-primary,#17212b); }
.ag-detect-task > svg { flex:none; margin-top:3px; color:#10b981; }
.ag-detect-quote { margin:5px 0 4px 21px; padding:2px 0 2px 9px; border-left:2px solid #10b981; color:var(--dsw-alias-label-primary,#17212b); font-size:12px; line-height:1.65; overflow-wrap:anywhere; }
.ag-detect-source { margin-left:21px; font-size:10.5px; line-height:1.6; color:var(--dsw-alias-label-secondary,#64748b); overflow-wrap:anywhere; }
.ag-detect-details { margin-top:8px; font-size:11px; color:var(--dsw-alias-label-secondary,#64748b); }
.ag-detect-details summary { cursor:pointer; width:fit-content; max-width:100%; border-radius:5px; }
.ag-detect-details summary:hover { color:var(--dsw-alias-label-primary,#17212b); }
.ag-detect-details ul { margin:6px 0 0; padding:0 0 0 18px; display:flex; flex-direction:column; gap:4px; overflow-wrap:anywhere; }
.ag-detect-details li strong { margin-right:6px; color:var(--dsw-alias-label-primary,#17212b); font-weight:550; }
.ag-detect-foot { display:flex; align-items:flex-start; gap:5px; margin-top:9px; padding-top:8px; border-top:1px dashed color-mix(in srgb,var(--dsw-alias-border-l1,#e2e8f0) 90%,transparent); font-size:10.5px; line-height:1.65; color:var(--dsw-alias-label-secondary,#64748b); }
.ag-detect-foot > svg { flex:none; margin-top:3px; }
@media (prefers-color-scheme:dark) { .ag-detect-chip.is-done { color:#6ee7b7; } .ag-detect-chip.is-uncertain,.ag-detect-chip.is-paused { color:#fbbf24; } .ag-detect-error { color:#fca5a5; } }
.ag-mini { position:relative; display:inline-flex; align-items:center; gap:3px; flex:none; height:30px; padding:0 2px; margin:0 1px; vertical-align:middle; }
.ag-mini-btn { height:28px; display:inline-flex; align-items:center; justify-content:center; gap:6px; padding:0 7px; margin:0; border:0; border-radius:8px; background:transparent; color:var(--dsw-alias-label-primary,#17212b); font-family:inherit; font-size:13px; line-height:20px; font-weight:500; letter-spacing:normal; white-space:nowrap; cursor:pointer; transition:background .16s,color .16s,opacity .16s; }
.ag-mini-btn:hover:not(:disabled) { background:rgba(16,185,129,.075); color:var(--dsw-alias-label-primary,#17212b); }
.ag-mini-btn:focus-visible { outline:2px solid #10b981; outline-offset:1px; }
.ag-mini-btn:disabled { cursor:not-allowed; } .ag-mini-btn[data-kind="refine"]:disabled { opacity:.4; }
.ag-mini-btn.is-on { color:var(--dsw-alias-label-primary,#17212b); font-weight:500; } .ag-mini-btn.is-on[data-kind="master"], .ag-mini-btn.is-on[data-kind="refine"] { color:var(--dsw-alias-label-primary,#17212b); }
.ag-mini-box { display:inline-flex; align-items:center; justify-content:center; flex:none; width:16px; height:16px; box-sizing:border-box; border-radius:4.5px; border:1.5px solid rgba(100,116,139,.62); background:rgba(255,255,255,.35); color:transparent; transition:background .18s,border-color .18s,box-shadow .18s,transform .12s; }
.ag-mini-box svg { display:block; width:13px; height:13px; overflow:visible; }
.ag-mini-box path { fill:none; stroke:currentColor; stroke-width:2; stroke-linecap:round; stroke-linejoin:round; stroke-dasharray:17; stroke-dashoffset:17; }
.ag-mini-btn:hover:not(:disabled) .ag-mini-box { border-color:#10b981; }
.ag-mini-btn:active:not(:disabled) .ag-mini-box { transform:scale(.92); }
.ag-mini-box.is-checked { color:#059669; border-color:#10b981; background:linear-gradient(145deg,rgba(16,185,129,.23),rgba(52,211,153,.09)); box-shadow:0 0 0 2px rgba(16,185,129,.09),inset 0 1px 0 rgba(255,255,255,.32); }
.ag-mini-box.is-checked path { stroke-dashoffset:0; animation:ag-mini-tick .22s ease-out both; }
.ag-mini-box.is-busy { color:#10b981; border-color:#10b981; border-top-color:transparent; border-radius:50%; animation:ag-mini-spin .7s linear infinite; }
@keyframes ag-mini-tick { from { stroke-dashoffset:17; opacity:.35; } to { stroke-dashoffset:0; opacity:1; } }
@keyframes ag-mini-spin { to { transform:rotate(360deg); } }
.ag-mini-loading { padding:0 9px; font-size:11px; color:var(--dsw-alias-label-secondary,#64748b); white-space:nowrap; }
.ag-mini-note { position:absolute; left:50%; bottom:calc(100% + 8px); transform:translateX(-50%); z-index:70; max-width:280px; padding:6px 10px; border-radius:8px; background:#16232b; color:#f0fdfa; font-size:11px; line-height:1.5; white-space:nowrap; box-shadow:0 5px 18px rgba(0,0,0,.24); pointer-events:none; }
.ag-mini-note.is-error { background:#7f1d1d; color:#fff; }
.ag-dark .ag-mini-btn { color:#cbd5e1; } .ag-dark .ag-mini-btn:hover:not(:disabled) { color:#ecfdf5; background:rgba(52,211,153,.1); }
.ag-dark .ag-mini-btn.is-on[data-kind="master"], .ag-dark .ag-mini-btn.is-on[data-kind="refine"] { color:#f1f5f9; }
.ag-dark .ag-mini-box { border-color:rgba(148,163,184,.65); background:rgba(30,41,59,.45); }
.ag-dark .ag-mini-box.is-checked { color:#6ee7b7; border-color:#34d399; background:linear-gradient(145deg,rgba(16,185,129,.30),rgba(52,211,153,.10)); box-shadow:0 0 0 2px rgba(52,211,153,.12),inset 0 1px 0 rgba(255,255,255,.14); }
@container (max-width:980px) { .ag-hero { grid-template-columns:auto minmax(0,1fr); } .ag-master { grid-column:1 / -1; justify-self:start; } .ag-stats { grid-template-columns:repeat(2,minmax(0,1fr)); } .ag-tabs { flex-wrap:wrap; } .ag-tab { flex:1 1 160px; } .ag-step-line { display:none; } .ag-sync-flow { gap:9px 14px; } }
@container (max-width:640px) { .ag-root { padding:16px 14px 26px; } .ag-header { flex-wrap:wrap; } .ag-title { font-size:20px; } .ag-tagline { font-size:12px; } .ag-hero { padding:18px 16px 15px; gap:12px; border-radius:16px; } .ag-hero-icon { width:44px; height:44px; border-radius:13px; } .ag-hero-copy h2 { font-size:19px; } .ag-hero-copy p { font-size:12px; } .ag-master { justify-self:stretch; justify-content:space-between; } .ag-stats { gap:7px; } .ag-stat { padding:10px 11px; } .ag-stat-value { font-size:21px; } .ag-panel-head { padding:14px 14px 11px; } .ag-doc-meta { padding:7px 14px; } .ag-paper { padding:15px 15px 20px; max-height:none; } .ag-panel-actions { justify-content:flex-start; } .ag-ledger { padding:10px 14px 11px; } .ag-setting-row { gap:12px; } .ag-sync-grid { padding:12px 13px 14px; } .ag-sync-flow { padding:11px 14px; } .ag-panel-head > .ag-pill { margin-left:2px; } }
@media (prefers-reduced-motion:reduce) { .ag-root * { animation-duration:.01ms !important; transition-duration:.01ms !important; scroll-behavior:auto !important; } }
`
    function MiniControls() {
      const [status, setStatus] = useState(null)
      const [busy, setBusy] = useState('')
      const [note, setNote] = useState({ text: '', error: false })
      const timer = useRef(null)
      const alive = useRef(true)
      const say = useCallback((text, error) => {
        if (timer.current) clearTimeout(timer.current)
        setNote({ text, error: Boolean(error) })
        timer.current = setTimeout(() => { if (alive.current) setNote({ text: '', error: false }) }, error ? 6000 : 3400)
      }, [])
      const load = useCallback(async (quiet) => {
        try { const v = await api('status'); if (alive.current) { setStatus(v); if (!quiet) setNote({ text: '', error: false }) } }
        catch (e) { if (alive.current && !status) say('读不到上下文进化状态，点一下重试', true) }
      }, [say])
      useEffect(() => {
        alive.current = true
        load(false)
        const sync = () => { load(true) }
        window.addEventListener('dsh-ai-growth-sync', sync)
        return () => { alive.current = false; window.removeEventListener('dsh-ai-growth-sync', sync); if (timer.current) clearTimeout(timer.current) }
      }, [load])
      if (!status) return h('div', { className: 'ag-mini', role: 'group', 'aria-label': '上下文进化快捷开关' }, h('style', null, CSS), h('button', { type: 'button', className: 'ag-mini-btn', onClick: () => load(false), title: '读取上下文进化状态' }, note.text ? '离线 · 重试' : '上下文进化…'))
      const masterOn = Boolean(status.enabled)
      const refineOn = Boolean(status.settings && status.settings.autoRefine)
      const toggle = async (kind) => {
        if (busy || !status) return
        setBusy(kind); setNote({ text: '', error: false })
        try {
          if (kind === 'master') {
            const next = await api('setEnabled', { enabled: !masterOn })
            setStatus(next)
            say(next.enabled ? (next.settings && next.settings.autoRefine ? '懂你已勾选：约 10 秒后自动精炼并归档' : '懂你已勾选：约 10 秒后自动归档') : '懂你已取消：不记录、不注入、不调用模型')
          } else {
            if (!masterOn) return
            const next = !refineOn
            const patch = { autoRefine: next }
            if (next && (!status.settings.provider || !status.settings.model)) {
              const catalog = await api('models')
              const first = (catalog.models || [])[0]
              if (!first) throw new Error('还没有可用的已登录模型，请先到上下文进化设置里选择')
              patch.provider = first.provider; patch.model = first.model
            }
            await api('updateSettings', { settings: patch })
            const fresh = await api('status')
            setStatus(fresh)
            say(next ? '精炼已勾选：会理解每轮，并定期把经验串起来' : '精炼已取消：继续本地留档，停止云端整理')
          }
          window.dispatchEvent(new CustomEvent('dsh-ai-growth-sync'))
        } catch (e) { say(e.message || String(e), true) }
        finally { if (alive.current) setBusy('') }
      }
      const noteNode = note.text ? h('span', { className: 'ag-mini-note ' + (note.error ? 'is-error' : ''), role: note.error ? 'alert' : 'status' }, note.text) : null
      const checkbox = (on, kind) => h('span', { className: 'ag-mini-box ' + (on ? 'is-checked ' : '') + (busy === kind ? 'is-busy' : ''), 'aria-hidden': 'true' }, on && busy !== kind ? h('svg', { viewBox: '0 0 16 16', focusable: 'false' }, h('path', { d: 'M3.3 8.3l3.1 3.2 6.3-6.8' })) : null)
      const refineActive = refineOn && masterOn
      return h('div', { className: 'ag-mini', role: 'group', 'aria-label': '上下文进化快捷开关', 'aria-busy': busy ? 'true' : 'false' },
        h('style', null, CSS),
        noteNode,
        h('button', { type: 'button', className: 'ag-mini-btn ' + (masterOn ? 'is-on' : ''), 'data-kind': 'master', 'aria-pressed': masterOn ? 'true' : 'false', 'aria-label': (masterOn ? '懂你已勾选，点击取消' : '懂你未勾选，点击开启'), disabled: Boolean(busy), onClick: () => toggle('master'), title: masterOn ? '懂你已勾选：自动记录并在每轮后约 10 秒整理；点一下取消' : '懂你未勾选：点一下开启自动记录、规则注入与约 10 秒后的自动整理' }, checkbox(masterOn, 'master'), h('span', null, '懂你')),
        h('button', { type: 'button', className: 'ag-mini-btn ' + (refineActive ? 'is-on' : ''), 'data-kind': 'refine', 'aria-pressed': refineActive ? 'true' : 'false', 'aria-label': refineActive ? '精炼已勾选，点击取消' : (!masterOn ? '精炼暂不可用，请先勾选懂你' : '精炼未勾选，点击开启'), disabled: Boolean(busy) || !masterOn, onClick: () => toggle('refine'), title: !masterOn ? (refineOn ? '精炼已勾选，但懂你未勾选时不会运行；先勾选懂你即可恢复' : '先勾选懂你，精炼才会运行') : refineOn ? '精炼与阶段整合已勾选：点一下只取消 AI 整理，基础留档继续' : '精炼未勾选：点一下让 AI 理解每轮，并每 4 轮整合经验' }, checkbox(refineActive, 'refine'), h('span', null, '精炼')))
    }
    const PanelIcon = (props) => svg(18, [h('path', { key: 'a', d: 'M12 22v-7' }), h('path', { key: 'b', d: 'M7 15c-3 0-5-2-5-5 0-1.8 1-3.3 2.5-4C5 5 6 4 6 3c1.8 0 3.4.7 4.5 2 1.1-1.3 2.7-2 4.5-2 0 1 1 2 1.5 3C18 6.7 19 8.2 19 10c0 3-2 5-5 5' }), h('path', { key: 'c', d: 'M12 15c0-3 2-5 5-5' }), h('path', { key: 'd', d: 'M12 15c0-2-1.5-4-4-4' })], props)
    return {
      inject: ['slots', 'locale'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(NS, { zh: { sidebarLabel: '上下文进化' }, en: { sidebarLabel: 'Context Evolution' } }), 'dsh-ai-growth: dictionaries')
        const boundT = ctx.locale.bind(NS)
        ctx.slots.inject('main', () => ctx.slots.register({ name: 'main', key: PANEL_ID, locale: NS }, GrowthPanel))
        ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({ name: 'sidebar.panellist', id: PANEL_ID, order: 34, label: () => boundT('sidebarLabel'), locale: NS }, PanelIcon))
        ctx.slots.inject('conversation.input.left', () => ctx.slots.register({ name: 'conversation.input.left', id: 'dsh-ai-growth-mini', order: 70, locale: NS }, MiniControls))
      },
    }
  },
})
