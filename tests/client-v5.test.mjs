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

function clientReconcileTodoReport() {
  const start = client.indexOf('function reconcileTodoReport(report, items) {');
  const end = client.indexOf('\n    function TodoCheckReport', start);
  assert.ok(start > 0 && end > start, 'reconcileTodoReport source not found');
  return new Function(client.slice(start, end) + '\nreturn reconcileTodoReport;')();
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

test('v0.6 registers inline square checkboxes before 懂你 and 精炼 labels, with a green tick', () => {
  const checks = [
    [/ctx\.slots\.inject\('conversation\.input\.left'/, 'inline slot injection'],
    [/id:\s*'dsh-ai-growth-mini',\s*order:\s*70/, 'mini slot registration and order'],
    [/role:\s*'group',\s*'aria-label':\s*'上下文进化快捷开关'/, 'mini accessible group'],
    [/'data-kind':\s*'master'/, 'master button kind'],
    [/'data-kind':\s*'refine'/, 'refine button kind'],
    [/'懂你'/, '懂你 label'],
    [/'精炼'/, '精炼 label'],
    [/checkbox\(masterOn, 'master'\), h\('span', null, '懂你'\)/, 'square checkbox before 懂你'],
    [/checkbox\(refineActive, 'refine'\), h\('span', null, '精炼'\)/, 'square checkbox before 精炼'],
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

test('v0.6 has five distinguishable modules, automatic saved checklist, and manual-only completion detection', () => {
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
    [/v0\.6\.2/, 'version 0.6.2'],
    [/ag-btn ag-detect-btn', onClick: onDetect/, '检测 toolbar button'],
    [/aria-label': detecting \? '正在检测待办事项完成情况' : '检测待办事项完成情况并自动办结'/, '检测 accessible state'],
    [/title: detecting \? '正在核对近 24 条脱敏对话证据，请稍候；完成后会标出每项的依据'/, '检测 hover tooltip'],
    [/onClick:\s*onDetect,[\s\S]{0,300}正在核对/, '检测 loading state and 正在核对 text'],
    [/function TodoCheckReport\(/, 'visible detection evidence report'],
    [/role:\s*'region',\s*'aria-label':\s*'上次待办检测结果',\s*'aria-live':\s*'polite'/, 'polite live result feedback'],
    [/api\('checkTodos', \{ expectedRev: m\.rev \}\)/, 'revision-guarded detection request'],
    [/if \(ref\.current\.detecting \|\| detecting \|\| editing \|\| dirty \|\| saving \|\| loadingDoc\) return/, 'no duplicate or draft-bypassing detection'],
    [/function reconcileTodoReport\(report, items\)/, 'report reconciled with current checklist'],
    [/h\(TodoCheckReport, \{ report: checkReport, items: items\.pending\.concat\(items\.completed\) \}\)/, 'report receives flattened pending and completed checklist items'],
    [/h\('div', \{ className: 'ag-model-row' \},\s*h\('label', \{ htmlFor: 'ag-model-select' \}/, 'model selector visible before auto-refine is enabled'],
    [/usage\.checkCalls/, 'detection included in usage ledger'],
    [/AI 当时的“已完成”只是线索，不会自动勾选/, 'report explains assistant claims are not auto-ticked'],
  ];
  for (const [rx, name] of checks) assert.ok(rx.test(client), 'missing ' + name);
  assert.doesNotMatch(client, /status\.settings\.autoRefine \? h\('div', \{ className: 'ag-model-row' \}/, 'model selector must not be hidden behind auto-refine');
  assert.ok(!client.includes('v0.4.0'), 'stale footer version');
});

test('v0.6.2 saved detection report follows later manual undo, deletion and manual completion', () => {
  const reconcile = clientReconcileTodoReport();
  const report = { items: [
    { line: 2, text: 'A', status: 'done' },
    { line: 3, text: 'B', status: 'done' },
    { line: 4, text: 'C', status: 'uncertain', reason: '证据不足' },
    { line: 5, text: 'D', status: 'open', reason: '还没做' },
  ] };
  // Owner unchecks A after detection; B stays done; C is later completed by hand; D is removed.
  const undone = reconcile(report, [
    { line: 2, text: 'A', checked: false },
    { line: 3, text: 'B', checked: true },
    { line: 4, text: 'C', checked: true },
  ]);
  assert.deepEqual(undone.doneNow.map(x => x.text), ['B']);
  assert.deepEqual(undone.reverted.map(x => x.text), ['A']);
  assert.deepEqual(undone.rest.map(x => x.text), []);
  assert.deepEqual(undone.handledLater.map(x => x.text), ['C']);
  assert.deepEqual(undone.removed.map(x => x.text), ['D']);
  // A manual tick on an item that was never auto-ticked is not misreported as an automatic win.
  const manual = reconcile(report, [
    { line: 2, text: 'A', checked: false },
    { line: 3, text: 'B', checked: false },
    { line: 4, text: 'C', checked: true },
    { line: 5, text: 'D', checked: false },
  ]);
  assert.deepEqual(manual.doneNow.map(x => x.text), []);
  assert.deepEqual(manual.reverted.map(x => x.text), ['A', 'B']);
  assert.deepEqual(manual.rest.map(x => x.text), ['D']);
  assert.deepEqual(manual.handledLater.map(x => x.text), ['C']);
});
