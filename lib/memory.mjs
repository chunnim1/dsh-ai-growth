import crypto from 'node:crypto';
import { clipChars } from './redact.mjs';

// v0.4: what the owner says about a remembered item outranks what the model inferred.
export const FEEDBACK = {
  confirmed: { label: '仍有效', help: '已核实，从现在起重新计算时效' },
  wrong: { label: '记错了', help: '这条事实不准确；不再用于检索或归纳' },
  outdated: { label: '已过时', help: '以前成立但现在变了；不再当作现状' },
  forbidden: { label: '以后别用', help: '不要主动提起或用于自动归纳；原文保留审计' },
};
export const SUPPRESSED = new Set(['wrong', 'outdated', 'forbidden']);
export const isSuppressed = turn => SUPPRESSED.has(String(turn?.feedback?.kind || ''));

const VOLATILE = /(?:价格|行情|报价|多少钱|元(?:起|左右|上下)?|优惠|折扣|补贴|便宜|最便宜|内存条|显卡报价|有货|缺货|库存|发布(?:时间|日期)?|上市|最新版|当前版本|目前版本|最新驱动|当前驱动|最新型号|目前支持|现在支持|限免|免费额度|订阅|模型版本|版本号|仍支持|停更|下架)/i;
export const FRESHNESS_DAYS = 30;
export function isVolatileText(text = '') { return VOLATILE.test(String(text || '')); }
export function freshnessFor(turn = {}, at = Date.now()) {
  const recorded = Number(turn.recordedAt || turn.startedAt || at) || at;
  const verified = turn.feedback?.kind === 'confirmed' ? Number(turn.feedback.at || recorded) : recorded;
  const ageDays = Math.max(0, Math.floor((at - verified) / 86400000));
  const volatile = isVolatileText([turn.title, turn.memory, turn.experience, ...(turn.todos || []), ...(turn.rules || [])].join(' '));
  const stale = !isSuppressed(turn) && volatile && ageDays >= FRESHNESS_DAYS;
  const label = isSuppressed(turn) ? '已停用' : stale ? '时效信息超过30天，需复核' : volatile ? (turn.feedback?.kind === 'confirmed' ? '时效信息 · 你已确认仍有效' : '时效信息 · 用前先核实') : ageDays >= 180 ? '较早记录 · 以现状为准' : '长期经验仍需以事实为准';
  return { ageDays, volatile, stale, lastVerifiedAt: verified, feedback: turn.feedback?.kind || '', label };
}

export function normalizeTaskText(text = '') {
  return String(text || '').toLowerCase().replace(/^[-*✓☐\[\]x\s]+/g, '').replace(/[\s，。；、,.!?！？：:（）()「」“”"'`~～]+/g, '').trim();
}
export function taskKey(text = '') {
  return 'task-' + crypto.createHash('sha256').update(normalizeTaskText(text)).digest('hex').slice(0, 14);
}
export function taskStatus(state, text) {
  const record = state?.taskFeedback?.[taskKey(text)];
  return record && ['done', 'dismissed'].includes(record.status) ? record.status : 'open';
}
export function activeTurns(state) {
  return Object.values(state?.sessions || {}).flatMap(s => (s.turns || []).filter(t => !isSuppressed(t)).map(t => ({ ...t, sessionTitle: s.title || '' })));
}
export function collectTaskItems(state) {
  const items = new Map();
  for (const t of activeTurns(state)) {
    for (const text of t.todos || []) {
      const key = taskKey(text);
      if (!items.has(key)) items.set(key, { key, text: clipChars(String(text), 180), source: 'turn', uid: t.uid || '', when: Number(t.recordedAt || t.startedAt || 0), status: 'open' });
    }
  }
  const syn = state?.synthesis;
  if (syn?.openThreads?.length) {
    for (const text of syn.openThreads) {
      const key = taskKey(text);
      if (!items.has(key)) items.set(key, { key, text: clipChars(String(text), 180), source: 'synthesis', when: Number(syn.updatedAt || 0), status: 'open' });
    }
  }
  for (const [key, rec] of Object.entries(state?.taskFeedback || {})) {
    if (!items.has(key)) items.set(key, { key, text: clipChars(String(rec.text || ''), 180), source: 'feedback', when: Number(rec.at || 0), status: 'open' });
    items.get(key).status = rec.status;
    items.get(key).statusAt = Number(rec.at || 0);
  }
  return [...items.values()].sort((a, b) => (a.status === 'open' ? 0 : 1) - (b.status === 'open' ? 0 : 1) || b.when - a.when);
}
export function taskFeedbackList(state) {
  return Object.entries(state?.taskFeedback || {}).map(([key, rec]) => ({ key, text: rec.text, status: rec.status, at: rec.at })).sort((a, b) => Number(b.at || 0) - Number(a.at || 0));
}
export function feedbackStats(state) {
  const counts = { confirmed: 0, wrong: 0, outdated: 0, forbidden: 0 };
  for (const s of Object.values(state?.sessions || {})) for (const t of s.turns || []) {
    const k = t.feedback?.kind;
    if (k && counts[k] !== undefined) counts[k]++;
  }
  return counts;
}
