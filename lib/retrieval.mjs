import { freshnessFor, isSuppressed } from './memory.mjs';

// v0.4 local hybrid recall: BM25-like phrase/field weighting + hashed sparse vectors
// + a tiny, transparent synonym table. This is lexical retrieval, NOT a neural
// embedding model and not a claim to understand arbitrary paraphrases.
const DIM = 2048;
const STOP = new Set(['我的', '你的', '请你', '什么', '怎么', '一下', '以后', '这个', '那个', '我们', '你们', '可以', '帮我', '的是', '是否', '一个', '以及', '就是', '如何', '为什么', '现在', '之前', '然后', '还是', '但是', '因为', '所以', '可能', '需要', '有没有', '进行', '关于', '这些', '那些']);
const SINGLE_STOP = new Set('的了是在和就也都很还又要把被给对与及或而但如若则其之这那我们你他她它一个下上中里吗呢吧啊呀'.split(''));
const SYNONYMS = [
  ['代理', 'proxy', 'mihomo', 'yycloud', '7890', '梯子'],
  ['内存', 'ram', 'ddr', 'ddr4', 'ddr5', '内存条', '插槽', '双通道'],
  ['显存', 'gpu', '显卡', 'vram', '爆显存', '显存不足'],
  ['模型', 'llm', 'gguf', '权重', 'flf2v', 'instruct', '大模型'],
  ['生图', '图像', '绘图', '图片', '照片', '出图'],
  ['视频', 'video', '生视频', '生成视频', '动画', '镜头'],
  ['声音', '音色', '配音', 'tts', '旁白', '语音'],
  ['部署', '安装', '装好', '启动', '运行', '端口', '服务'],
  ['报错', '错误', '失败', 'bug', '故障', '无法', '崩溃', '没反应'],
  ['很慢', '太慢', '速度慢', '慢', '卡顿', '速度', '性能', '加速', '很快', '更快', '耗时', '慢吞吞'],
  ['价格', '多少钱', '预算', '报价', '行情', '内存条价格', '便宜', '省钱', '免费'],
  ['偏好', '习惯', '规则', '喜欢', '答复方式', '别用', '不要用', '大白话'],
  ['公文', '材料', '汇报', '写作', '台账', '驻村', '统战'],
  ['无审查', 'uncensored', 'uncersored', '社区微调', '微调', 'lora', '破限', 'abliterated'],
  ['搜索', '搜索引擎', '百度', 'github', 'b站', '抖音', '找项目'],
];
const FIELDS = [['title', 2.4], ['memory', 1.5], ['experience', 1.3], ['rules', 1.8], ['todos', 1.35], ['answer', 1.0]];

function fnv(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
function addToken(map, token, weight) {
  if (!token || STOP.has(token)) return;
  const h = fnv(token);
  const idx = h % DIM, sign = ((h >>> 16) & 1) ? 1 : -1;
  const cur = map.get(idx) || 0;
  map.set(idx, cur + sign * weight);
}
export function tokenize(text = '', { synonyms = false } = {}) {
  const s = String(text || '').toLowerCase().slice(0, 12000);
  const weights = new Map();
  const add = (t, w) => { if (t && !STOP.has(t) && !SINGLE_STOP.has(t)) weights.set(t, Math.max(weights.get(t) || 0, w)); };
  for (const word of s.match(/[a-z0-9][a-z0-9_.+-]*/g) || []) {
    if (word.length >= 2) { add(word, 1.15); for (const p of word.split(/[_.+-]+/)) if (p.length >= 2) add(p, 0.8); }
  }
  for (const phrase of s.match(/[\u3400-\u9fff]+/g) || []) {
    if (phrase.length === 1) add(phrase, 1.15);
    for (let i = 0; i < phrase.length - 1; i++) add(phrase.slice(i, i + 2), 1.15);
    for (let i = 0; i < phrase.length - 2; i++) add(phrase.slice(i, i + 3), 0.5);
    for (const ch of phrase) add(ch, 0.16);
  }
  if (synonyms) {
    for (const group of SYNONYMS) {
      if (!group.some(term => s.includes(term))) continue;
      for (const term of group) for (const [t, w] of tokenize(term)) add(t, w * 0.62);
    }
  }
  // Stopwords can have entered from the recursive synonym expansion.
  for (const t of [...weights.keys()]) if (STOP.has(t) || SINGLE_STOP.has(t)) weights.delete(t);
  return weights;
}
function vectorFromWeights(weights) {
  const v = new Float32Array(DIM);
  for (const [term, w] of weights) { const h = fnv(term), idx = h % DIM, sign = ((h >>> 16) & 1) ? 1 : -1; v[idx] += sign * w; }
  let norm = 0; for (const x of v) norm += x * x; norm = Math.sqrt(norm) || 1;
  for (let i = 0; i < DIM; i++) v[i] /= norm;
  return v;
}
function dot(a, b) { let s = 0; for (let i = 0; i < DIM; i++) s += a[i] * b[i]; return s; }
function docVector(row) {
  const v = new Float32Array(DIM);
  for (const [field, fw] of FIELDS) {
    const val = Array.isArray(row[field]) ? row[field].join(' ') : row[field];
    const weights = tokenize(String(val || ''));
    for (const [term, w] of weights) { const h = fnv(term), idx = h % DIM, sign = ((h >>> 16) & 1) ? 1 : -1; v[idx] += sign * w * fw; }
  }
  let norm = 0; for (const x of v) norm += x * x; norm = Math.sqrt(norm) || 1;
  for (let i = 0; i < DIM; i++) v[i] /= norm;
  return v;
}
/** @returns {{turn: object, score: number, matched: string[], freshness: object}[]} */
export function retrieve(turns = [], query = '', { limit = 5, now = Date.now() } = {}) {
  const q = String(query || '').trim().toLowerCase().slice(0, 300);
  if (!q) return [];
  const base = tokenize(q), expanded = tokenize(q, { synonyms: true });
  const qv = vectorFromWeights(expanded);
  const qList = [...base.keys()].filter(t => t.length >= 2);
  const out = [];
  for (const t of turns) {
    if (isSuppressed(t)) continue;
    const fresh = freshnessFor(t, now);
    if (fresh.feedback === 'outdated') continue;
    const dv = docVector(t);
    let score = Math.max(0, dot(qv, dv));
    const title = String(t.title || '').toLowerCase();
    const memory = String(t.memory || '').toLowerCase();
    if (q.length >= 2) score += title.includes(q) ? 0.50 : 0;
    if (q.length >= 2) score += memory.includes(q) ? 0.24 : 0;
    const docTokens = new Set([...tokenize([t.title, t.memory, t.experience, (t.rules || []).join(' '), (t.todos || []).join(' '), t.answer].join(' ')).keys()]);
    const matched = qList.filter(x => docTokens.has(x)).slice(0, 8);
    // Small tie-breakers only: a stale price or version cannot outrank a current,
    // directly relevant memory just because it is newer.
    score += 0.035 * Math.exp(-fresh.ageDays / 180);
    if (fresh.feedback === 'confirmed') score += 0.04;
    if (fresh.stale) score *= 0.68;
    if (score >= 0.06) out.push({ turn: t, score: Math.round(score * 10000) / 10000, matched, freshness: fresh });
  }
  out.sort((a, b) => b.score - a.score || Number(b.turn.recordedAt || 0) - Number(a.turn.recordedAt || 0));
  return out.slice(0, Math.max(1, Math.min(20, Number(limit) || 5)));
}
export function rankPatterns(patterns = [], query = '', limit = 4) {
  const q = String(query || '').trim().toLowerCase();
  if (!q) return [];
  const qv = vectorFromWeights(tokenize(q, { synonyms: true }));
  return patterns.map(p => {
    const text = String(p.text || '');
    const v = vectorFromWeights(tokenize(text));
    let score = Math.max(0, dot(qv, v));
    if (q.length >= 2 && text.toLowerCase().includes(q)) score += 0.3;
    return { ...p, score: Math.round(score * 10000) / 10000 };
  }).filter(p => p.score >= 0.06).sort((a, b) => b.score - a.score).slice(0, limit);
}
