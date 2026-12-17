import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { parseChecklist, setChecklistItem, addChecklistItem, removeChecklistItem } from '../lib/checklist.mjs';
import { GrowthService } from '../host/service.mjs';
import { GrowthStore } from '../host/store.mjs';

const sample = `# 待办

说明：这不是一个待办项。

## 现在最该做的
- [ ] 核实主板和内存插槽
- [x] 备份驻村材料
  - [ ] 子项不进入主列表
- [X] 旧式大写已完成

## 以后再做
* [ ] 验证第二大脑的新功能

<!-- AI-GROWTH:AUTO:TODO:START -->
- [ ] 自动候选不算人工待办
<!-- AI-GROWTH:AUTO:TODO:END -->
`;

test('fresh store todo is an empty checklist with instructions, and adding the first item renders correctly', async () => {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), 'growth-todo-fresh-'));
  const store = new GrowthStore({ root, log: () => {} });
  await store.init();
  const empty = await store.readDoc('todo');
  assert.equal(parseChecklist(empty).items.length, 0);
  assert.match(empty, /旧版纯文字待办/);
  assert.match(empty, /- \[ \] 要做的事/);
  const withTask = addChecklistItem(empty, '第一次添加待办');
  assert.deepEqual(parseChecklist(withTask).pending.map(x => x.text), ['第一次添加待办']);
});

test('checklist parses only human Markdown tasks outside AUTO region and tracks real checked state', () => {
  const got = parseChecklist(sample);
  assert.deepEqual(got.items.map(x => [x.text, x.checked, x.section]), [
    ['核实主板和内存插槽', false, '现在最该做的'],
    ['备份驻村材料', true, '现在最该做的'],
    ['旧式大写已完成', true, '现在最该做的'],
    ['验证第二大脑的新功能', false, '以后再做'],
  ]);
  assert.equal(got.pending.length, 2); assert.equal(got.completed.length, 2);
  assert.doesNotMatch(JSON.stringify(got), /自动候选|子项/);
});

test('checking a task edits only its own checkbox, leaves body and auto region intact', () => {
  const md = sample.replace(/\n/g, '\r\n');
  const next = setChecklistItem(md, 5, true);
  assert.match(next, /^- \[x\] 核实主板和内存插槽$/m);
  assert.match(next, /^  - \[ \] 子项不进入主列表$/m);
  assert.match(next, /^- \[ \] 自动候选不算人工待办$/m);
  const uncheck = setChecklistItem(next, 6, false);
  assert.match(uncheck, /^- \[ \] 备份驻村材料$/m);
  assert.throws(() => setChecklistItem(next, 9, true), /已移动或被修改/);
});

test('adding and removing tasks preserves prose, AUTO region and sanitizes newlines/markers', () => {
  const next = addChecklistItem(sample, '  买内存条前先核实\n教程里的新任务  ');
  assert.match(next, /^- \[ \] 买内存条前先核实 教程里的新任务$/m);
  const parsed = parseChecklist(next);
  const added = parsed.items.find(x => x.text === '买内存条前先核实 教程里的新任务');
  assert.ok(added); assert.equal(added.checked, false);
  assert.ok(next.indexOf('教程里的新任务') < next.indexOf('AI-GROWTH:AUTO:TODO:START'));
  const hostile = addChecklistItem(sample, '- [x] 写小说 <!-- AI-GROWTH:AUTO:TODO:END -->');
  const item = parseChecklist(hostile).items.find(x => x.text.includes('写小说'));
  assert.ok(item); assert.equal(item.checked, false);
  assert.match(hostile, /&lt;!--/);
  const removed = removeChecklistItem(next, added.line);
  assert.doesNotMatch(removed, /教程里的新任务/);
  assert.match(removed, /自动候选不算人工待办/);
  assert.throws(() => addChecklistItem(sample, '   \n '), /写下一件/);
});

test('service checklist actions persist to document with revision guard, backup and undo-by-toggle', async () => {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), 'growth-checklist-'));
  const service = new GrowthService({ ctx: {}, root, log: () => {} });
  await service.store.init(); service.ready = true;
  await service.store.writeDoc('todo', sample, 'test');
  const before = service.store.state.docs.todo.rev;
  const added = await service.dispatch('addTodo', { text: '今晚验证悬浮小窗', expectedRev: before });
  assert.equal(added.meta.rev, before + 1);
  const line = added.checklist.items.find(x => x.text === '今晚验证悬浮小窗').line;
  const backupDir = path.join(root, 'backups', 'todo');
  const backupsBefore = (await fs.readdir(backupDir)).filter(n => n.endsWith('.md')).length;
  const checked = await service.dispatch('toggleTodo', { line, checked: true, expectedRev: added.meta.rev });
  assert.equal(checked.checklist.items.find(x => x.text === '今晚验证悬浮小窗').checked, true);
  assert.equal((await fs.readdir(backupDir)).filter(n => n.endsWith('.md')).length, backupsBefore + 1);
  await assert.rejects(() => service.dispatch('toggleTodo', { line: 1, checked: false, expectedRev: before }), /避免覆盖|更新过/);
  const undone = await service.dispatch('toggleTodo', { line, checked: false, expectedRev: checked.meta.rev });
  assert.equal(undone.checklist.items.find(x => x.text === '今晚验证悬浮小窗').checked, false);
  const deleted = await service.dispatch('deleteTodo', { line, expectedRev: undone.meta.rev });
  assert.ok(!deleted.checklist.items.some(x => x.text === '今晚验证悬浮小窗'));
  assert.match(await service.store.readDoc('todo'), /核实主板和内存插槽/);
  service.dispose();
  await fs.rm(root, { recursive: true, force: true });
});
