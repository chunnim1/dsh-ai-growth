// Human-owned checklist for the Todo tab. The Markdown file stays the source of
// truth so exports and manual edits keep working; only top-level Markdown task
// lines outside the plugin's AUTO region count.
const START = /<!--\s*AI-GROWTH:AUTO:TODO:START\s*-->/;
const END = /<!--\s*AI-GROWTH:AUTO:TODO:END\s*-->/;
const TASK = /^([-*+])\s+\[([ xX])\]\s+(.+?)\s*$/;
const MAX_TASK_CHARS = 400;
const bad = (message, status = 400) => Object.assign(new Error(message), { status });
const normalize = (md) => String(md ?? '').replace(/\r\n?/g, '\n');

export function parseChecklist(markdown) {
  const lines = normalize(markdown).split('\n');
  const items = [];
  let inAuto = false;
  let section = '';
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (START.test(line)) { inAuto = true; continue; }
    if (END.test(line)) { inAuto = false; continue; }
    if (inAuto) continue;
    const h = line.match(/^##\s+(.+?)\s*$/);
    if (h) { section = h[1].replace(/[*_`]/g, '').trim(); continue; }
    const m = line.match(TASK);
    if (!m) continue;
    items.push({ line: i, checked: m[2].toLowerCase() === 'x', text: m[3].trim(), section });
  }
  return { items, pending: items.filter(x => !x.checked), completed: items.filter(x => x.checked) };
}

function taskLineMap(markdown) {
  const map = new Map();
  for (const item of parseChecklist(markdown).items) map.set(item.line, item);
  return map;
}

export function setChecklistItem(markdown, line, checked) {
  const md = normalize(markdown);
  const index = Number(line);
  const item = taskLineMap(md).get(index);
  if (!item) throw bad('这条待办已移动或被修改，请刷新清单后再试。', 409);
  const lines = md.split('\n');
  lines[index] = lines[index].replace(/^([-*+]\s+\[)[ xX](\]\s+)/, `$1${checked ? 'x' : ' '}$2`);
  return lines.join('\n');
}

function cleanTaskText(input) {
  let text = String(input ?? '')
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^[-*+]\s+(\[[ xX]\]\s+)?/, '')
    .replace(/<!--/g, '&lt;!--')
    .replace(/-->/g, '--&gt;')
    .trim();
  if (!text) throw bad('请写下一件想记住的待办。');
  if (text.length > MAX_TASK_CHARS) text = text.slice(0, MAX_TASK_CHARS).trimEnd() + '…';
  return text;
}

export function addChecklistItem(markdown, text) {
  const md = normalize(markdown);
  const line = `- [ ] ${cleanTaskText(text)}`;
  const lines = md.split('\n');
  const at = lines.findIndex(x => START.test(x));
  if (at >= 0) {
    let insertAt = at;
    while (insertAt > 0 && !lines[insertAt - 1].trim()) insertAt--;
    lines.splice(insertAt, 0, line, '');
    return lines.join('\n');
  }
  return md.replace(/\s+$/, '') + '\n' + line + '\n';
}

export function removeChecklistItem(markdown, line) {
  const md = normalize(markdown);
  const index = Number(line);
  if (!taskLineMap(md).has(index)) throw bad('这条待办已移动或被修改，请刷新清单后再试。', 409);
  const lines = md.split('\n');
  lines.splice(index, 1);
  return lines.join('\n');
}
