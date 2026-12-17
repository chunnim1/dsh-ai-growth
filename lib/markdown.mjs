const WIDTH = { n: 1, a: 1, d: 1, e: 1, i: 1, l: 1, t: 1, o: 1, s: 1, c: 1, r: 1, p: 1, u: 1, v: 1, x: 1, z: 1, m: 2, w: 2 };
export const textWidth = (s = '') => [...String(s)].reduce((n, ch) => n + (ch.charCodeAt(0) > 255 ? 2 : (WIDTH[ch.toLowerCase()] || 1.5)), 0);
export function clip(s = '', maxWidth = 40) {
  const t = String(s).replace(/\s+/g, ' ').trim();
  if (textWidth(t) <= maxWidth) return t;
  let out = '', n = 0;
  for (const ch of t) { const w = ch.charCodeAt(0) > 255 ? 2 : 1.5; if (n + w > maxWidth - 1) break; out += ch; n += w; }
  return out + '…';
}
export const firstLine = (s = '') => String(s).split(/\r?\n/).map(x => x.trim()).find(Boolean) || '';
export function safeName(s = '未命名') {
  return String(s).replace(/[\\/:*?"<>|\u0000-\u001f]/g, '_').replace(/^\.+|\.+$/g, '').slice(0, 48) || '未命名';
}
export function stripMarkdown(s = '') {
  return String(s).replace(/```[\s\S]*?```/g, ' [代码] ').replace(/`([^`]*)`/g, '$1').replace(/!\[[^\]]*\]\([^)]*\)/g, '[图片]').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/<[^>]+>/g, ' ').replace(/[#>*_~|]/g, ' ').replace(/\s+/g, ' ').trim();
}
export function splitFrontmatter(md = '') {
  const m = String(md).match(/^---\s*\r?\n([\s\S]*?)\r?\n---\s*(?:\r?\n|$)/);
  return m ? { front: m[1], body: md.slice(m[0].length) } : { front: '', body: String(md) };
}
// Build the small, predictable prompt excerpt that is injected on each turn.
// Tables are deliberately skipped: in the rules document they describe capabilities, not
// instructions, and truncating a table row produces noisy and expensive prompt text.
// Priority: the concise "injectable rules" section first, then the opening role paragraph.
export function digestMarkdown(md = '', budget = 1500) {
  // Candidate rules and external-sync content are untrusted working notes.
  // They are intentionally stored in the four books for review, but must never
  // become system-prompt instructions until the owner promotes them by hand.
  const { body: rawBody } = splitFrontmatter(md);
  const body = rawBody
    .replace(/<!--\s*AI-GROWTH:(?:AUTO:RULES|SYNC):START\s*-->[\s\S]*?<!--\s*AI-GROWTH:(?:AUTO:RULES|SYNC):END\s*-->/g, '')
    .replace(/<!--[\s\S]*?-->/g, '');
  const picked = [];
  let n = 0;
  const clean = s => String(s).replace(/\*\*/g, '').replace(/`/g, '').replace(/\s+/g, ' ').trim();
  const push = (text, label) => {
    const t = clean(text);
    if (!t) return false;
    const line = (label ? label : '') + t;
    const w = textWidth(line) + 2;
    if (n + w > budget) return false;
    picked.push(line); n += w; return true;
  };
  // A short persona anchor helps every future turn, not only the first one.
  const paragraphs = body.split(/\n\s*\n/).map(x => x.trim());
  const rolePara = paragraphs.find(p => !/^(#|>|\||```|---)/.test(p) && /^你是一个|^你是|你的角色/.test(clean(p)));
  if (rolePara) push(clip(clean(rolePara), 300), '角色：');
  // Collect numbered/bulleted items from every section explicitly meant for
  // injection (confirmed collaboration rules and the short owner profile).
  // Auto-extracted candidates live under other headings/markers and are never
  // selected here until the owner promotes them into this confirmed section.
  const sections = [...body.matchAll(/^#{2,4}[^\n]*(?:可直接注入|可注入|核心规则|协作规则清单)[^\n]*\n([\s\S]*?)(?=\n#{1,4}\s|(?![\s\S]))/gm)];
  let lines = [];
  if (sections.length) {
    for (const section of sections) lines.push(...section[1].split(/\r?\n/).filter(l => /^\s*(?:\d+[.、)]|[-*+])\s+/.test(l)));
  }
  if (!lines.length) {
    // Generic fallback for a user-edited rules file without that exact heading.
    lines = body.split(/\r?\n/).filter(l => /^\s*(?:\d+[.、)]|[-*+])\s+/.test(l) && !/^\s*\|/.test(l));
  }
  for (const raw of lines) {
    const line = raw.trim().replace(/^(\d+[.、)]|[-*+])\s+/, '• ').replace(/\*\*/g, '').replace(/`/g, '');
    if (!line || line.length < 4) continue;
    const maxWidth = 360;
    const fitted = textWidth(line) > maxWidth ? clip(line, maxWidth) : line;
    if (!push(fitted)) break;
  }
  return picked.join('\n');
}
export function summarizeItems(items = []) {
  return items.map(x => typeof x === 'string' ? x : JSON.stringify(x)).join('；');
}
export function formatAutoEntry(e) {
  const lines = [];
  if (e.memory) lines.push(`- **这轮聊了**：${e.memory}`);
  if (e.experience) lines.push(`- **经验 / 做法**：${e.experience}`);
  if (e.todos?.length) lines.push(`- **可能待办**：${e.todos.join('；')}`);
  if (e.rules?.length) lines.push(`- **协作偏好候选**：${e.rules.join('；')}`);
  if (e.tools?.length) lines.push(`- **调用工具**：${e.tools.join('、')}`);
  if (e.answer) lines.push(`- **回应摘录**：${e.answer}`);
  if (e.durationMs) lines.push(`- **耗时**：约 ${Math.round(e.durationMs / 1000)} 秒`);
  return lines.join('\n');
}
