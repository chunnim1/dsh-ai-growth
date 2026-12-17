import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { parseChecklist } from '../lib/checklist.mjs';

// The browser bundle cannot be imported in Node (it calls window.__ModuleLoader__),
// so these are narrow contract checks around the parts that caused real UI bugs.
const client = fs.readFileSync(new URL('../client.v5.js', import.meta.url), 'utf8');
const sample = '# Todo\n\n- [ ] first\n- [x] second\n- [ ] third\n';
const sampleWithAuto = sample + '\n<!-- AI-GROWTH:AUTO:TODO:START -->\n### 自动提取的待办候选\n- [ ] machine candidate\n<!-- AI-GROWTH:AUTO:TODO:END -->\n';

function clientParseTodoMarkdown() {
  const start = client.indexOf('function parseTodoMarkdown(raw) {');
  const end = client.indexOf('\n    function TodoChecklist', start);
  assert.ok(start > 0 && end > start, 'parseTodoMarkdown source not found');
  return new Function(client.slice(start, end) + '\nreturn parseTodoMarkdown;')();
}

test('v0.5 checklist client and server share zero-based line indexes', () => {
  const first = parseChecklist(sample).items[0];
  // Markdown line indexes passed over the wire are zero-based. The bug this
  // test guards against was an off-by-one, which checked the *next* item.
  assert.equal(first.line, 2);
  assert.match(client, /const item = \{ line: index, text: m\[2\], checked:/);
  assert.doesNotMatch(client, /const item = \{ line: index \+ 1,/);
  assert.match(client, /action: 'toggleTodo'|, 'toggleTodo'/);
  // Machine-owned candidates live between the real AUTO markers. They must
  // never inflate the human checklist or become togglable task rows.
  const parsed = clientParseTodoMarkdown()(sampleWithAuto);
  const server = parseChecklist(sampleWithAuto);
  assert.deepEqual(parsed.pending.map(x => x.line), server.items.filter(x => !x.checked).map(x => x.line));
  assert.deepEqual(parsed.completed.map(x => x.line), server.items.filter(x => x.checked).map(x => x.line));
  assert.equal(parsed.pending.length, 2);
  assert.ok(!parsed.pending.some(x => x.text.includes('machine candidate')));
});

test('v0.5.1 registers inline 懂你 and 精炼 labels followed by square checkboxes with a green tick', () => {
  const checks = [
    [/ctx\.slots\.inject\('conversation\.input\.left'/, 'inline slot injection'],
    [/id:\s*'dsh-ai-growth-mini',\s*order:\s*70/, 'mini slot registration and order'],
    [/role:\s*'group',\s*'aria-label':\s*'第二大脑快捷开关'/, 'mini accessible group'],
    [/'data-kind':\s*'master'/, 'master button kind'],
    [/'data-kind':\s*'refine'/, 'refine button kind'],
    [/'懂你'/, '懂你 label'],
    [/'精炼'/, '精炼 label'],
    [/h\('span', null, '懂你'\), checkbox\(masterOn, 'master'\)/, 'square checkbox after 懂你'],
    [/h\('span', null, '精炼'\), checkbox\(refineActive, 'refine'\)/, 'square checkbox after 精炼'],
    [/\.ag-mini-box \{/, 'square checkbox styling'],
    [/\.ag-mini-box\.is-checked \{/, 'green checked styling'],
    [/stroke:currentColor; stroke-width:2; stroke-linecap:round; stroke-linejoin:round/, 'crisp SVG tick'],
  ];
  for (const [rx, name] of checks) assert.ok(rx.test(client), 'missing ' + name);
  const miniStart = client.indexOf('function MiniControls()');
  const miniSource = client.slice(miniStart);
  assert.ok((miniSource.match(/h\('style', null, CSS\)/g) || []).length >= 2, 'composer controls must carry their CSS even when the plugin page was never opened');
  assert.ok(miniSource.includes("if (!status) return h('div', { className: 'ag-mini'"), 'first render and loaded state both need the style');
  assert.ok(!client.includes('ag-mini-dot'), 'old round status dots should be gone');
  for (const stale of ['开总结', '总结已开', '开精炼', '精炼已开', '精炼待命']) assert.ok(!client.includes(stale), 'stale capsule label ' + stale);
});

test('v0.5 has five distinguishable modules and an automatic saved checklist', () => {
  // Each tab gets its own accent token through nth-child rules in the real UI.
  for (const hex of ['#0ea5a0', '#3b82f6', '#8b5cf6', '#f59e0b', '#ec4899']) assert.ok(client.includes('--tab:' + hex), 'missing tab accent ' + hex);
  const checks = [
    [/function TodoChecklist\(/, 'checklist component'],
    [/type:\s*'checkbox'/, 'native checkboxes'],
    [/勾选即完成，自动保存/, 'automatic save hint'],
    [/取消勾选可恢复/, 'restore hint'],
    [/'toggleTodo'/, 'toggle action'],
    [/'addTodo'/, 'add action'],
    [/'deleteTodo'/, 'delete action'],
    [/v0\.5\.1/, 'version 0.5.1'],
  ];
  for (const [rx, name] of checks) assert.ok(rx.test(client), 'missing ' + name);
  assert.ok(!client.includes('v0.4.0'), 'stale footer version');
});
