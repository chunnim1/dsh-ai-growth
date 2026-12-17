import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { digestMarkdown, formatAutoEntry } from '../lib/markdown.mjs?v=20261218a';
import { redact, stripControl, clipChars } from '../lib/redact.mjs';
import { FEEDBACK, isSuppressed, freshnessFor, taskKey, taskStatus, collectTaskItems, feedbackStats } from '../lib/memory.mjs?v=20261218c';

export const DOC_META = [
  { id: 'rules', file: '01_AI属性与宿主画像.md', title: '对话规则', subtitle: 'AI 该是谁 · 怎么跟你配合', icon: '01' },
  { id: 'memory', file: '02_对话记忆与电脑资产.md', title: '对话记忆', subtitle: '聊过什么 · 装了什么 · 哪些东西不能动', icon: '02' },
  { id: 'experience', file: '03_对话经验与协作手册.md', title: '对话经验', subtitle: '你的习惯 · 踩过的坑 · 越用越顺手', icon: '03' },
  { id: 'todo', file: '04_当前待办与下一步.md', title: '待办清单', subtitle: '现在最该做的事 · 不把建议当命令', icon: '04' },
];
export const MARKERS = {
  memory: ['<!-- AI-GROWTH:AUTO:MEMORY:START -->', '<!-- AI-GROWTH:AUTO:MEMORY:END -->'],
  experience: ['<!-- AI-GROWTH:AUTO:EXPERIENCE:START -->', '<!-- AI-GROWTH:AUTO:EXPERIENCE:END -->'],
  rules: ['<!-- AI-GROWTH:AUTO:RULES:START -->', '<!-- AI-GROWTH:AUTO:RULES:END -->'],
  todo: ['<!-- AI-GROWTH:AUTO:TODO:START -->', '<!-- AI-GROWTH:AUTO:TODO:END -->'],
  sync: ['<!-- AI-GROWTH:SYNC:START -->', '<!-- AI-GROWTH:SYNC:END -->'],
};
export const emptyState = () => ({
  schema: 1,
  revision: 0,
  enabled: false,
  settings: { autoRefine: false, autoInject: true, delaySeconds: 10, provider: '', model: '', maxDocKb: 768, synthesisEvery: 4, sensitiveGuard: true, autoAudit: true, auditEvery: 10 },
  docs: Object.fromEntries(DOC_META.map(d => [d.id, { ...d, rev: 1, updatedAt: 0, charCount: 0 }])),
  sessions: {},
  seenSeq: {},
  baseline: { sessions: 0, turns: 0, messages: 0, note: '' },
  // IDs already counted by the hand-curated baseline. New official imports are
  // picked up by the read-only archive scanner instead of being counted twice.
  archive: { knownIds: [], scannedAt: 0, imported: [] },
  jobs: [],
  stats: { totalTurns: 0, totalSessions: 0, refinedTurns: 0, heuristicTurns: 0 },
  sync: { lastImportedAt: 0, batches: 0, importedTurns: 0 },
  rulesDigest: '',
  focusDigest: '',
  // Cumulative, AI-written understanding of recent turns. This is derived data,
  // always rebuilt from evidence and shown as "待验证"; it never becomes a rule.
  synthesis: null,
  synthesisHistory: [],
  // v0.4: owner corrections, finished/dismissed tasks, and small-sample quality audits.
  taskFeedback: {},
  audits: [],
  synthesisAttemptedRefinedCount: 0,
  auditAttemptedRefinedCount: 0,
  // The provider's totalTokens can include cache-hit input on top of inputTokens
  // and outputTokens. Keep the cache bucket separate so every displayed sum adds up.
  usage: { refineCalls: 0, refineTokens: 0, refineInputTokens: 0, refineCacheReadTokens: 0, refineOutputTokens: 0, refineFailed: 0, synthesisCalls: 0, synthesisTokens: 0, synthesisInputTokens: 0, synthesisCacheReadTokens: 0, synthesisOutputTokens: 0, synthesisFailed: 0, auditCalls: 0, auditTokens: 0, auditInputTokens: 0, auditCacheReadTokens: 0, auditOutputTokens: 0, auditFailed: 0, checkCalls: 0, checkTokens: 0, checkInputTokens: 0, checkCacheReadTokens: 0, checkOutputTokens: 0, checkFailed: 0, refinePrivacyPaused: 0, synthesisPrivacyPaused: 0, auditPrivacyPaused: 0, checkPrivacyPaused: 0 },
  // v0.6: last manual "检测待办" report. It records which tasks were ticked,
  // the exact supporting quotation, and what remained open/uncertain/paused.
  todoCheck: null,
  lastEventAt: 0,
  lastProcessedAt: 0,
  runtime: { startedAt: 0, listenerHits: 0, sessionEvents: 0 },
});
const now = () => Date.now();
const clone = o => JSON.parse(JSON.stringify(o));
function stampName(d = new Date()) {
  return d.toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z');
}
export function today(d = new Date()) {
  return new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Shanghai', year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);
}

export class GrowthStore {
  constructor({ root, log = (...a) => console.log('[ai-growth]', ...a) }) {
    this.root = path.resolve(root);
    this.docsDir = path.join(this.root, 'docs');
    this.backupsDir = path.join(this.root, 'backups');
    this.stateFile = path.join(this.root, 'state.json');
    this.syncDir = path.join(this.root, 'sync');
    this.log = log;
    this.state = null;
    this.docCache = new Map();
    this.queue = Promise.resolve();
    this._docQueues = new Map();
    this._saveChain = Promise.resolve();
  }
  async init() {
    await fs.mkdir(this.docsDir, { recursive: true });
    await fs.mkdir(this.backupsDir, { recursive: true });
    await fs.mkdir(this.syncDir, { recursive: true });
    try { this.state = JSON.parse(await fs.readFile(this.stateFile, 'utf8')); }
    catch (e) { if (e.code !== 'ENOENT') throw e; this.state = emptyState(); }
    const priorUsage = this.state.usage || {};
    this.state = { ...emptyState(), ...this.state, settings: { ...emptyState().settings, ...(this.state.settings || {}) }, docs: { ...emptyState().docs, ...(this.state.docs || {}) }, stats: { ...emptyState().stats, ...(this.state.stats || {}) }, sync: { ...emptyState().sync, ...(this.state.sync || {}) }, archive: { ...emptyState().archive, ...(this.state.archive || {}) }, usage: { ...emptyState().usage, ...priorUsage }, runtime: { startedAt: now(), listenerHits: 0, sessionEvents: 0 } };
    this.state.taskFeedback = this.state.taskFeedback && typeof this.state.taskFeedback === 'object' ? this.state.taskFeedback : {};
    this.state.audits = Array.isArray(this.state.audits) ? this.state.audits : [];
    this.state.synthesisHistory = Array.isArray(this.state.synthesisHistory) ? this.state.synthesisHistory : [];
    // Older state files predate the cache bucket. Backfill only that missing bucket;
    // newer files keep the provider-reported value even when a provider rounds oddly.
    for (const kind of ['refine', 'synthesis', 'audit']) {
      const cacheKey = kind + 'CacheReadTokens';
      if (priorUsage[cacheKey] === undefined) {
        this.state.usage[cacheKey] = Math.max(0, Number(this.state.usage[kind + 'Tokens'] || 0) - Number(this.state.usage[kind + 'InputTokens'] || 0) - Number(this.state.usage[kind + 'OutputTokens'] || 0));
      }
    }
    this.state.archive.knownIds = Array.isArray(this.state.archive.knownIds) ? this.state.archive.knownIds : [];
    this.state.archive.imported = Array.isArray(this.state.archive.imported) ? this.state.archive.imported : [];
    this.state.runtime = { startedAt: now(), listenerHits: 0, sessionEvents: 0 };
    for (const meta of DOC_META) {
      const sm = this.state.docs[meta.id];
      sm.file = meta.file; sm.title = meta.title; sm.subtitle = meta.subtitle; sm.icon = meta.icon;
      if (!sm.rev) sm.rev = 1;
      try { const content = await fs.readFile(path.join(this.docsDir, meta.file), 'utf8'); sm.charCount = content.length; if (!sm.updatedAt) sm.updatedAt = now(); }
      catch (e) { if (e.code === 'ENOENT') { await fs.writeFile(path.join(this.docsDir, meta.file), await this.defaultDoc(meta), 'utf8'); sm.charCount = (await this.readDoc(meta.id)).length; } else throw e; }
    }
    await this.refreshDigest(false);
    this.state.stats.totalTurns = Object.values(this.state.sessions).reduce((a, s) => a + (s.turns?.length || 0), 0);
    this.state.stats.totalSessions = Object.values(this.state.sessions).filter(s => s.turns?.length).length;
    this.state.stats.refinedTurns = Object.values(this.state.sessions).reduce((a, s) => a + (s.turns || []).filter(t => t.mode === 'refined').length, 0);
    this.state.stats.importedTurns = Object.values(this.state.sessions).reduce((a, s) => a + (s.turns || []).filter(t => t.mode === 'imported').length, 0);
    this.state.stats.heuristicTurns = Object.values(this.state.sessions).reduce((a, s) => a + (s.turns || []).filter(t => t.mode === 'heuristic').length, 0);
    await this.persist();
    return this;
  }
  async defaultDoc(meta) {
    if (meta.id === 'todo') {
      return `# ${meta.title}\n\n> ${meta.subtitle}\n\n## 现在要做的\n\n<!-- 直接用插件顶部的输入框添加事项；也可点「编辑档案」，按「- [ ] 要做的事」一行一件。 -->\n\n> 每轮自动发现的待办候选只记在下方自动区，不会混进你的清单。旧版纯文字待办请把要做的事改写为 \`- [ ] 内容\` 的复选框行。\n`;
    }
    return `# ${meta.title}\n\n> ${meta.subtitle}\n\n这份档案还在等待第一次整合。开启右上角总开关后，每轮对话约 10 秒后会自动在这里沉淀。\n`;
  }
  async readDoc(id) {
    const meta = DOC_META.find(d => d.id === id);
    if (!meta) throw Object.assign(new Error('未知档案'), { status: 404 });
    return fs.readFile(path.join(this.docsDir, meta.file), 'utf8');
  }
  async persist() {
    // Serialize snapshots. Without this, two timers finishing together reuse the
    // same temp file and can rename an older snapshot over a newer one.
    const snapshot = JSON.stringify(this.state, null, 2);
    const run = (this.queue || Promise.resolve()).catch(() => {}).then(async () => {
      const tmp = `${this.stateFile}.${process.pid}.${Date.now()}.${Math.random().toString(36).slice(2)}.tmp`;
      await fs.writeFile(tmp, snapshot, 'utf8');
      await fs.rename(tmp, this.stateFile);
    });
    this.queue = run.catch(() => {});
    return run;
  }
  async refreshDigest(save = true) {
    const md = await this.readDoc('rules');
    // Keep all confirmed rules, including the account-history guardrails appended at the end.
    // Current 27-rule book produces ~2,000 characters; the large switch can disable injection.
    this.state.rulesDigest = digestMarkdown(md, 6000);
    // A few recent threads make the assistant aware of what the owner is doing
    // now. This is explicitly unconfirmed reference data, not a collaboration rule.
    const recent = Object.values(this.state.sessions || {}).flatMap(s => (s.turns || []).map(t => ({ ...t, sessionTitle: s.title || '' })))
      .filter(t => t.mode !== 'imported' && t.title && !isSuppressed(t)).sort((a, b) => Number(b.recordedAt || 0) - Number(a.recordedAt || 0)).slice(0, 3);
    this.state.focusDigest = recent.map(t => `• ${clipChars(stripControl(t.title || '对话'), 50)}${t.memory ? '：' + clipChars(stripControl(t.memory), 105) : ''}`).join('\n');
    if (save) await this.persist();
  }
  bump() { this.state.revision = (this.state.revision || 0) + 1; }
  async backupDoc(id, label) {
    const meta = DOC_META.find(d => d.id === id);
    const file = path.join(this.docsDir, meta.file);
    this.docCache.delete(id);
    const dir = path.join(this.backupsDir, id);
    try {
      const old = await fs.readFile(file, 'utf8');
      if (!old) return;
      await fs.mkdir(dir, { recursive: true });
      const rev = this.state.docs[id]?.rev || 1;
      await fs.writeFile(path.join(dir, `${stampName()}-r${rev}-${label || 'edit'}.md`), old, 'utf8');
      const names = (await fs.readdir(dir)).filter(n => n.endsWith('.md')).sort();
      for (const n of names.slice(0, Math.max(0, names.length - 24))) await fs.unlink(path.join(dir, n)).catch(() => {});
    } catch (e) { if (e.code !== 'ENOENT') throw e; }
  }
  _enqueueDoc(id, task) {
    const prev = this._docQueues.get(id) || Promise.resolve();
    const run = prev.catch(() => {}).then(task);
    this._docQueues.set(id, run.catch(() => {}));
    return run;
  }
  writeDoc(id, markdown, reason = 'edit', opts = {}) {
    return this._enqueueDoc(id, () => this._writeDocNow(id, markdown, reason, opts));
  }
  async _writeDocNow(id, markdown, reason = 'edit', { backup = true, refreshDigest = true, expectedRev = null } = {}) {
    const meta = DOC_META.find(d => d.id === id);
    if (!meta) throw Object.assign(new Error('未知档案'), { status: 404 });
    const sm = this.state.docs[id];
    if (expectedRev != null && Number(expectedRev) !== Number(sm.rev)) throw Object.assign(new Error(`这份档案刚被其他操作更新过（现在 r${sm.rev}）。请先重新载入，避免覆盖人工修改。`), { status: 409 });
    const md = String(markdown).replace(/\r\n?/g, '\n');
    if (md.length > 1200000) throw Object.assign(new Error('这份档案超过 120 万字符，为保护界面性能，请先整理或导出后拆分。'), { status: 413 });
    if (!md.trim()) throw Object.assign(new Error('档案内容不能为空。'), { status: 400 });
    if (backup) await this.backupDoc(id, reason);
    const target = path.join(this.docsDir, meta.file);
    const tmp = `${target}.${process.pid}.tmp`;
    await fs.writeFile(tmp, md, 'utf8');
    await fs.rename(tmp, target);
    this.docCache.delete(id);
    sm.rev = (sm.rev || 0) + 1; sm.updatedAt = now(); sm.charCount = md.length;
    this.bump();
    if (refreshDigest && (id === 'rules' || id === 'memory')) await this.refreshDigest(false);
    await this.persist();
    return clone(sm);
  }
  async appendRegion(id, addition, markerKey = id, reason = 'auto') {
    if (!addition || !String(addition).trim()) return null;
    return this._enqueueDoc(id, async () => {
      const md = await this.readDoc(id);
      const [startTag, endTag] = MARKERS[markerKey];
      const additionTrim = String(addition).replace(/\r\n?/g, '\n').trim();
      let next;
      const a = md.lastIndexOf(startTag), b = md.lastIndexOf(endTag);
      if (a >= 0 && b > a) {
        const inner = md.slice(a + startTag.length, b).trim();
        next = md.slice(0, a + startTag.length) + '\n\n' + (inner ? inner + '\n\n' : '') + additionTrim + '\n\n' + md.slice(b);
      } else {
        next = md.replace(/\s+$/, '') + '\n\n' + startTag + '\n\n' + additionTrim + '\n\n' + endTag + '\n';
      }
      return this._writeDocNow(id, next, reason, { refreshDigest: false });
    });
  }
  recordEvents(evs) {
    this.state.lastEventAt = now();
    this.state.runtime.listenerHits++; this.state.runtime.sessionEvents += evs.length;
  }
  _replaceAutoRegion(md, markerKey, body) {
    const [startTag, endTag] = MARKERS[markerKey];
    const re = new RegExp(startTag.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '[\\s\\S]*?' + endTag.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    const has = re.test(md);
    const text = String(body || '').trim();
    if (!text) return has ? md.replace(new RegExp('\\n*' + re.source + '\\n*'), '\n\n').replace(/\s+$/, '\n') : md;
    if (has) return md.replace(re, `${startTag}\n\n${text}\n\n${endTag}`);
    return md.replace(/\s+$/, '') + `\n\n${startTag}\n\n${text}\n\n${endTag}\n`;
  }
  /**
   * Rebuild the four AUTO regions from committed turns. Replacing (not blindly
   * appending) makes retry idempotent after a partial disk failure: the next
   * run computes the same complete blocks from state without duplicating rows.
   */
  async _rebuildAuto() {
    const label = t => {
      const ms = Number(t.startedAt) || Number(t.recordedAt) || now();
      try { return new Intl.DateTimeFormat('zh-CN', { timeZone: 'Asia/Shanghai', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date(ms)); }
      catch { return new Date(ms).toLocaleString('zh-CN', { hour12: false }); }
    };
    const all = Object.values(this.state.sessions).flatMap(s => (s.turns || []).map(t => ({ t, s })));
    // Owner feedback suppresses an item from every automatic layer while keeping the
    // original for audit/undo. Human-authored book text outside AUTO regions is untouched.
    const active = all.filter(({ t }) => !isSuppressed(t));
    const suppressed = all.filter(({ t }) => isSuppressed(t));
    const mark = t => `<!-- AG:${String(t.uid || '').replace(/[^a-zA-Z0-9:._-]/g, '_')} -->`;
    const rawSyn = this.state.synthesis;
    const syn = rawSyn ? { ...rawSyn, openThreads: (rawSyn.openThreads || []).filter(x => taskStatus(this.state, x) === 'open') } : null;
    const synWhen = syn?.updatedAt ? label({ recordedAt: syn.updatedAt }) : '';
    const latestEvidence = active.length ? Math.max(...active.map(({ t }) => Number(t.recordedAt || t.startedAt || 0))) : 0;
    const synMeta = syn ? `> 由 ${syn.model || '所选模型'} 于 ${synWhen} 综合 ${syn.turnCount || 0} 轮真实记录归纳；最近证据 ${latestEvidence ? label({ recordedAt: latestEvidence }) : '未知'}。这是可随新证据修正的认识，不是新指令；时效信息用前先核实。\n\n` : '';
    const synMem = syn?.overview ? `### 阶段综合记忆 · AI归纳\n${synMeta}- ${syn.overview}\n\n` : '';
    const synExp = syn?.patterns?.length ? `### 跨轮经验规律 · AI阶段归纳（待验证）\n${synMeta}${syn.patterns.map(p => `- **[${p.confidence || '中'}] ${p.text}**${p.evidence ? `（依据：${p.evidence}）` : ''}`).join('\n')}\n\n` : '';
    const freshTag = t => { const f = freshnessFor(t); return f.volatile ? ` · ${f.stale ? '⚠️ 时效信息已超过30天，需复核' : f.feedback === 'confirmed' ? '时效信息 · 你已确认仍有效' : '时效信息，用前核实'}` : ''; };
    const mem = synMem + active.map(({ t }) => `${mark(t)}\n### ${label(t)} · ${t.title || '对话记录'}${freshTag(t)}\n${formatAutoEntry({ ...t, durationMs: 0 }) || '- 已收到这轮，等待文字回复。'}`).join('\n\n') + (suppressed.length ? `\n\n### 已由你纠正或停用的记录（不参与自动归纳、注入与检索；原文仍在你本机）\n${suppressed.map(({ t }) => `- ${label(t)} · ${t.title || '对话记录'} · ${FEEDBACK[t.feedback?.kind]?.label || '已停用'}`).join('\n')}` : '');
    const exp = synExp + active.map(({ t }) => `${mark(t)}\n### ${label(t)} · ${t.title || '对话记录'}${freshTag(t)}\n- ${t.experience || '轻量模式未做语义提炼，暂无可复用经验（待补充）。'}\n- 工具：${t.tools?.length ? t.tools.join('、') : '没有调用外部工具'}`).join('\n\n');
    const ruleLines = active.flatMap(({ t }) => (t.rules || []).map(r => `- ${label(t)}｜候选（请人工确认后再升级为固定规则）：${r}`));
    const aiPrefLines = (syn?.preferences || []).map(p => `- **[${p.confidence || '中'}] ${p.text}**｜阶段归纳候选（需确认，尚未生效）`);
    const ruleBody = [aiPrefLines.length ? `### AI 归纳的偏好候选（请确认后，把确认内容写入上方人工规则区）\n${aiPrefLines.join('\n')}` : '', ruleLines.join('\n')].filter(Boolean).join('\n\n');
    const todoLines = active.flatMap(({ t }) => (t.todos || []).filter(r => taskStatus(this.state, r) === 'open').map(r => `- [ ] ${label(t)}｜候选（未确认）：${r}`));
    const threadLines = (syn?.openThreads || []).map(r => `- [ ] ${synWhen}${freshnessFor({ recordedAt: syn.updatedAt, memory: r }).stale ? ' · 较早线索，请确认是否仍需要' : ''}｜AI阶段归纳线索（候选，未确认）：${r}`);
    const todoBody = [threadLines.length ? `### AI 发现的未闭环线索（候选，不是命令）\n${threadLines.join('\n')}` : '', todoLines.length ? `### 自动提取的待办候选\n${todoLines.join('\n')}` : ''].filter(Boolean).join('\n\n');
    const bodies = { memory: mem, experience: exp, rules: ruleBody, todo: todoBody };
    for (const id of ['memory', 'experience', 'rules', 'todo']) {
      const md = await this.readDoc(id);
      const next = this._replaceAutoRegion(md, id, bodies[id]);
      if (next !== md) await this._writeDocNow(id, next, 'auto-' + id, { refreshDigest: false });
    }
  }
  _recount() {
    const turns = Object.values(this.state.sessions).flatMap(s => s.turns || []);
    this.state.stats.totalTurns = turns.length;
    this.state.stats.totalSessions = Object.values(this.state.sessions).filter(s => s.turns?.length).length;
    this.state.stats.refinedTurns = turns.filter(t => t.mode === 'refined').length;
    this.state.stats.importedTurns = turns.filter(t => t.mode === 'imported').length;
    this.state.stats.heuristicTurns = turns.filter(t => t.mode === 'heuristic').length;
  }
  saveSession(sessionId, entries, info = {}) {
    const run = this._saveChain.catch(() => {}).then(() => this._saveSessionNow(sessionId, entries, info));
    this._saveChain = run.catch(() => {});
    return run;
  }
  async _saveSessionNow(sessionId, entries, info = {}) {
    const sid = String(sessionId || 'unknown');
    let s = this.state.sessions[sid];
    if (!s) s = this.state.sessions[sid] = { id: sid, title: info.title || entries[0]?.title || '新的对话', firstAt: entries[0]?.startedAt || now(), lastAt: now(), turns: [], lastSeq: 0 };
    if (info.title) s.title = info.title;
    const existing = new Set(s.turns.map(t => String(t.uid)));
    const fresh = [];
    for (const e of entries) {
      const uid = `${sid}:${e.uid || e.turn}`;
      if (existing.has(uid)) continue;
      existing.add(uid); fresh.push({ ...e, uid });
    }
    if (!fresh.length) return [];
    const before = clone(this.state.sessions);
    const at = now();
    s.turns.push(...fresh.map(e => ({ ...e, recordedAt: at }))); s.lastAt = at;
    try { await this._rebuildAuto(); }
    catch (e) { this.state.sessions = before; this._recount(); throw e; }
    this.state.lastProcessedAt = at;
    this._recount();
    await this.refreshDigest(false);
    this.bump(); await this.persist();
    return fresh;
  }
  async saveSynthesis(synthesis) {
    const run = this._saveChain.catch(() => {}).then(async () => {
      const before = this.state.synthesis;
      this.state.synthesis = synthesis;
      try { await this._rebuildAuto(); }
      catch (e) { this.state.synthesis = before; throw e; }
      this.bump(); await this.persist();
      return synthesis;
    });
    this._saveChain = run.catch(() => {});
    return run;
  }
  async setTurnFeedback(uid, kind = '') {
    const run = this._saveChain.catch(() => {}).then(async () => {
      const k = String(kind || '');
      if (k && !FEEDBACK[k]) throw Object.assign(new Error('未知的记忆反馈类型。'), { status: 400 });
      let found = null, session = null;
      for (const s of Object.values(this.state.sessions || {})) { const t = (s.turns || []).find(x => x.uid === uid); if (t) { found = t; session = s; break; } }
      if (!found) throw Object.assign(new Error('没有找到这条自动记忆；可能已被删除或来自旧档案。'), { status: 404 });
      const previousKind = found.feedback?.kind || '';
      if (k) found.feedback = { kind: k, at: now() }; else delete found.feedback;
      await this._rebuildAuto();
      await this.refreshDigest(false);
      this.bump(); await this.persist();
      return { uid, feedback: found.feedback || null, previousKind, mode: found.mode, title: found.title || '', sessionId: session.id };
    });
    this._saveChain = run.catch(() => {});
    return run;
  }
  async setTaskFeedback(key, status = 'open') {
    const run = this._saveChain.catch(() => {}).then(async () => {
      if (!['open', 'done', 'dismissed'].includes(status)) throw Object.assign(new Error('未知的待办状态。'), { status: 400 });
      const item = collectTaskItems(this.state).find(x => x.key === key);
      if (!item) throw Object.assign(new Error('没有找到这条待办候选。'), { status: 404 });
      if (status === 'open') delete this.state.taskFeedback[key];
      else this.state.taskFeedback[key] = { text: item.text, status, at: now() };
      await this._rebuildAuto();
      this.bump(); await this.persist();
      return { item: { ...item, status }, taskFeedback: this.state.taskFeedback };
    });
    this._saveChain = run.catch(() => {});
    return run;
  }
  async recordAudit(audit) {
    const run = this._saveChain.catch(() => {}).then(async () => {
      this.state.audits = [audit, ...(this.state.audits || [])].slice(0, 20);
      this.state.auditAttemptedRefinedCount = Number(audit.refinedCount || 0);
      this.bump(); await this.persist();
      return audit;
    });
    this._saveChain = run.catch(() => {});
    return run;
  }
  async syncImport(docs, meta = {}) {
    if (!docs || typeof docs !== 'object') throw Object.assign(new Error('同步内容里没有档案。'), { status: 400 });
    const fingerprint = crypto.createHash('sha256').update(JSON.stringify(DOC_META.map(d => docs[d.id] || ''))).digest('hex');
    const seen = this.state.sync.seenHashes || (this.state.sync.seenHashes = []);
    if (seen.includes(fingerprint)) return { imported: [], duplicate: true, status: this.publicState() };
    const imported = []; let count = 0;
    for (const d of DOC_META) {
      const text = docs[d.id];
      if (typeof text !== 'string' || !text.trim()) continue;
      const cleanText = redact(stripControl(text)).replace(/<!--\s*AI-GROWTH:[\s\S]*?-->/g, '').trim();
      if (!cleanText) continue;
      const addition = `### 外部同步批次 ${new Date().toLocaleString('zh-CN', { hour12: false })}${meta.source ? ` · 来源：${String(meta.source).replace(/[<>\r\n]/g, '').slice(0, 60)}` : ''}\n\n<!-- 以下为其他 Agent 枚举或本插件交接导出。待审阅的外部资料，不进规则摘要，不覆盖人工正文。 -->\n\n${cleanText}`;
      const sm = await this.appendRegion(d.id, addition, 'sync', 'sync-import');
      if (!sm) continue;
      imported.push({ id: d.id, rev: sm.rev }); count++;
    }
    if (!count) throw Object.assign(new Error('没有认出四份档案（rules / memory / experience / todo）。'), { status: 400 });
    seen.push(fingerprint);
    this.state.sync.seenHashes = seen.slice(-100);
    this.state.sync.lastImportedAt = now(); this.state.sync.batches++;
    this.state.sync.importedTurns += Number(meta.turns) || 0;
    this.bump(); await this.refreshDigest(false); await this.persist();
    return imported;
  }
  publicState() {
    const st = clone(this.state);
    st.runtime = { ...st.runtime };
    st.jobs = (st.jobs || []).slice(0, 12);
    st.sessions = Object.fromEntries(Object.entries(st.sessions || {}).filter(([, s]) => s.turns?.length).map(([id, s]) => [id, { id, title: s.title, firstAt: s.firstAt, lastAt: s.lastAt, rounds: s.turns.length, turns: (s.turns || []).slice(-30).map(t => ({ uid: t.uid, title: t.title, memory: t.memory, experience: t.experience, answer: t.answer, todos: t.todos, rules: t.rules, tools: t.tools, mode: t.mode, recordedAt: t.recordedAt, feedback: t.feedback || null, freshness: freshnessFor(t) })) }]));
    if (st.synthesis) st.synthesis = { ...st.synthesis, openThreads: (st.synthesis.openThreads || []).filter(x => taskStatus(this.state, x) === 'open') };
    st.taskItems = collectTaskItems(this.state);
    st.feedbackStats = feedbackStats(this.state);
    st.seenSeq = undefined;
    return st;
  }
  async addJob(job) {
    this.state.jobs = [job, ...this.state.jobs.filter(j => j.id !== job.id)].slice(0, 30);
    this.bump(); await this.persist();
  }
}
export const newId = () => crypto.randomUUID();
