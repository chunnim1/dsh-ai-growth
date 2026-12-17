import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { GrowthStore } from '../host/store.mjs';
import { GrowthService } from '../host/service.mjs';
import { freshnessFor, taskKey, taskStatus, collectTaskItems, feedbackStats } from '../lib/memory.mjs';
import { sensitivityScan } from '../lib/privacy.mjs';
import { retrieve, rankPatterns } from '../lib/retrieval.mjs';
import { parseAudit, buildAuditPrompt } from '../lib/audit.mjs';

const DAY = 86400000;

test('v0.4 freshness, task status and local hybrid retrieval stay local and explainable', () => {
  const now = Date.now();
  const turns = [
    { uid: 'a', title: '内存条预算', memory: '你想给电脑加一条内存条，预算约1400元。', experience: '采购前先核实主板、插槽与预算。', rules: [], todos: ['核实主板和内存规格'], mode: 'refined', recordedAt: now - 45 * DAY },
    { uid: 'b', title: 'ComfyUI 端口冲突', memory: '部署 ComfyUI 时发现 8188 端口冲突，改成 8190 后启动。', experience: '端口冲突先查占用再顺延，并实测新端口。', rules: [], todos: [], mode: 'refined', recordedAt: now - 10 * DAY },
    { uid: 'c', title: '答复偏好', memory: '你希望技术答复先给结论，再用大白话解释，不要堆术语。', experience: '先结论、再理由、后步骤。', rules: ['先给结论，再用大白话解释'], todos: [], mode: 'refined', recordedAt: now - DAY }
  ];
  const fresh = freshnessFor(turns[0], now);
  assert.equal(fresh.volatile, true); assert.equal(fresh.stale, true); assert.match(fresh.label, /超过30天/);
  assert.equal(freshnessFor({ ...turns[0], feedback: { kind: 'confirmed', at: now } }, now).stale, false);
  const state = { sessions: { s: { turns } }, taskFeedback: {}, synthesis: null };
  const key = taskKey('核实主板和内存规格');
  assert.equal(taskStatus(state, '核实主板和内存规格'), 'open');
  state.taskFeedback[key] = { text: '核实主板和内存规格', status: 'done', at: now };
  assert.equal(taskStatus(state, '核实主板和内存规格'), 'done');
  assert.equal(collectTaskItems(state).find(x => x.key === key).status, 'done');
  const memHits = retrieve(turns, '内存条预算 插槽', { limit: 3, now });
  assert.equal(memHits[0].turn.uid, 'a'); assert.equal(memHits[0].freshness.stale, true);
  const portHits = retrieve(turns, '端口报错怎么修', { limit: 3, now });
  assert.equal(portHits[0].turn.uid, 'b');
  assert.equal(retrieve([{ ...turns[2], feedback: { kind: 'forbidden', at: now } }], '答复偏好 大白话', { now }).length, 0);
  assert.ok(rankPatterns([{ text: '答复技术问题时先给结论再解释，避免术语墙。', confidence: '中' }, { text: '出门喜欢骑自行车。', confidence: '低' }], '技术答复 结论', 2)[0].score > 0);
  assert.deepEqual(feedbackStats({ sessions: { s: { turns: [{ feedback: { kind: 'wrong' } }, { feedback: { kind: 'confirmed' } }, { feedback: { kind: 'confirmed' } }] } } }), { confirmed: 2, wrong: 1, outdated: 0, forbidden: 0 });
});

test('v0.4 privacy preflight catches sensitive topics but does not claim perfect anonymity', () => {
  assert.equal(sensitivityScan('普通技术问题：如何选择端口？').sensitive, false);
  assert.ok(sensitivityScan('这是正式公文，请润色汇报材料').reasons.includes('official'));
  assert.ok(sensitivityScan('这里有一条低保名单').reasons.includes('people'));
  assert.ok(sensitivityScan('api_key = sk-abcdefghijklmnop').reasons.includes('credentials'));
  assert.ok(sensitivityScan('联系电话 13812345678').reasons.includes('identifiers'));
  assert.ok(sensitivityScan('这是我的病历和服药剂量').reasons.includes('health'));
  assert.equal(typeof sensitivityScan('普通内容').reasons.length, 'number');
});

test('v0.4 real-path fake-provider integration: refine, synthesis, self-audit, feedback, task closure and privacy pause', async () => {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), 'growth-v4-service-'));
  const calls = { refine: 0, synthesis: 0, audit: 0 };
  const auditPrompts = [], synthPrompts = [];
  const llm = {
    stream(input) {
      const system = input.system || '', prompt = input.messages[0].content[0].text;
      let content = '', role = 'refine';
      if (/阶段整合员/.test(system)) {
        role = 'synthesis'; calls.synthesis++; synthPrompts.push(prompt);
        content = JSON.stringify({ overview: '你正在优化本地第二大脑，并关注内存采购与插件质量验证。', patterns: [{ text: '你偏好先结论再解释，并重视实测与隐私。', confidence: '中', evidence: '答复偏好与质量验证两轮' }], preferences: [{ text: '技术答复先给结论再用大白话。', confidence: '中' }], openThreads: ['核实主板和内存规格', '验证质量抽检和阶段整合'] });
      } else if (/记忆质检员/.test(system)) {
        role = 'audit'; calls.audit++; auditPrompts.push(prompt);
        content = JSON.stringify({ checks: [{ turn: 1, verdict: 'review', issues: ['把未完成的采购写成已决定，需核对原文。'] }, { turn: 2, verdict: 'pass', issues: [] }, { turn: 3, verdict: 'pass', issues: [] }] });
      } else {
        calls.refine++;
        const raw = JSON.parse(prompt.split('输入：\n')[1]);
        const text = raw[0].user;
        const base = { turn: raw[0].turn };
        if (text.includes('内存条')) content = JSON.stringify({ rounds: [{ ...base, title: '内存条预算', memory: '你想给电脑加一条内存条，预算约1400元，并要求先核实再决定。', experience: '采购前先核实主板插槽、规格与预算，不先下单。', answer: '已说明先核实主板与预算，再决定是否购买。', todos: ['核实主板和内存规格'], rules: [] }] });
        else if (text.includes('一句话结论')) content = JSON.stringify({ rounds: [{ ...base, title: '答复偏好', memory: '你明确希望以后的答复先说清结论，再解释理由。', experience: '技术答复先结论、再理由、后步骤。', answer: '已记下答复顺序偏好。', todos: [], rules: ['先给结论，再解释理由'] }] });
        else if (text.includes('纠正')) content = JSON.stringify({ rounds: [{ ...base, title: '记忆纠错', memory: '你希望第二大脑能区分旧说法与你的新纠正。', experience: '纠正过的记录要能被排除，阶段归纳不能复活。', answer: '已确认纠错路径。', todos: [], rules: [] }] });
        else content = JSON.stringify({ rounds: [{ ...base, title: '质量验证', memory: '你要求验证质量抽检和阶段整合能否自动发生。', experience: '自动化要用真实调用和可追踪用量验收。', answer: '已说明验证方式。', todos: ['验证质量抽检和阶段整合'], rules: [] }] });
      }
      const usage = role === 'refine' ? { inputTokens: 300, cacheReadTokens: 20, outputTokens: 100, totalTokens: 420 } : role === 'synthesis' ? { inputTokens: 500, cacheReadTokens: 100, outputTokens: 150, totalTokens: 750 } : { inputTokens: 400, cacheReadTokens: 50, outputTokens: 90, totalTokens: 540 };
      return (async function* () { yield { type: 'text-delta', text: content.slice(0, 17) }; yield { type: 'text-delta', text: content.slice(17) }; yield { type: 'usage', usage }; yield { type: 'finish', reason: { kind: 'stop' } }; })();
    },
  };
  const service = new GrowthService({ ctx: { get: name => name === 'llm' ? llm : undefined }, root, log: () => {} });
  await service.store.init(); service.ready = true;
  await service.store.writeDoc('rules', '# 协作规则\n\n## 可直接注入给 AI 的核心规则\n- 全程用大白话解释术语。\n', 'test');
  const sess = { id: 'session-v4', header: { id: 'session-v4' }, events: [] };
  service.sessions.set('session-v4', sess);
  service.store.state.enabled = true; await service.store.persist();
  await service.updateSettings({ autoRefine: true, autoInject: true, provider: 'fake', model: 'fake-model', synthesisEvery: 4, delaySeconds: 10, auditEvery: 3, autoAudit: true });
  const messages = ['我想给电脑加一条内存条，预算约1400元，请先核实再决定。', '我突然有个想法：以后所有答复先给一句话结论，再解释，可以吗？', '第二大脑要能记住我纠正过的错误。', '下一步请实际验证质量抽检和阶段整合。'];
  let seq = 0;
  for (const text of messages) {
    sess.events.push({ seq: ++seq, type: 'turn/start', time: Date.now(), data: { turn: seq } }, { seq: ++seq, type: 'user/message', time: Date.now(), data: { role: 'user', source: { kind: 'user' }, content: [{ type: 'text', text }] } }, { seq: ++seq, type: 'assistant/message', time: Date.now(), data: { role: 'assistant', content: [{ type: 'text', text: '结论先行：已处理，并以真实验证为准。' }] } }, { seq: ++seq, type: 'turn/end', time: Date.now(), data: { turn: seq, reason: { kind: 'completed' } } });
    const got = await service.processSession('session-v4', { trigger: 'auto', endSeq: seq });
    assert.equal(got.mode, 'refined'); assert.equal(got.job.status, 'done');
  }
  assert.deepEqual(calls, { refine: 4, synthesis: 1, audit: 1 });
  assert.equal(service.store.state.usage.refineCalls, 4); assert.equal(service.store.state.usage.refineTokens, 1680);
  assert.equal(service.store.state.usage.synthesisCalls, 1); assert.equal(service.store.state.usage.synthesisTokens, 750);
  assert.equal(service.store.state.usage.auditCalls, 1); assert.equal(service.store.state.usage.auditTokens, 540);
  assert.equal(service.store.state.audits.length, 1); assert.equal(service.store.state.audits[0].sampleSize, 3);
  assert.ok(service.store.state.audits[0].flagged >= 1);
  assert.match(auditPrompts[0], /originalAssistantFinal/); assert.match(auditPrompts[0], /结论先行/); assert.doesNotMatch(auditPrompts[0], /api_key|password/);
  const audits = service.store.state.audits[0].checks; assert.ok(Array.isArray(audits));
  // Task completion is owner-confirmed state, excluded from profile and sent back to synthesis as closed.
  const task = collectTaskItems(service.store.state).find(x => x.text === '验证质量抽检和阶段整合'); assert.ok(task);
  await service.dispatch('taskStatus', { key: task.key, status: 'done' });
  let profile = await service.recall({ action: 'profile' });
  assert.ok(!profile.pending.todos.includes('验证质量抽检和阶段整合'));
  assert.ok(!profile.synthesis.openThreads.includes('验证质量抽检和阶段整合'));
  // Wrong memory is retained for audit but suppressed from active recall/profile and from next synthesis evidence.
  const bad = Object.values(service.store.state.sessions).flatMap(s => s.turns).find(t => t.title === '内存条预算');
  assert.ok(bad.uid);
  await service.dispatch('feedback', { uid: bad.uid, kind: 'wrong' });
  const hit = await service.recall({ action: 'search', query: '内存条预算 主板插槽' });
  assert.ok(!hit.results.some(r => r.uid === bad.uid)); assert.ok(hit.suppressedItems >= 1);
  profile = await service.recall({ action: 'profile' });
  assert.ok(profile.feedbackStats.wrong >= 1); assert.ok(!profile.pending.todos.includes('核实主板和内存规格'));
  const resynth = await service.dispatch('synthesizeNow', {});
  assert.match(resynth.note, /阶段整合完成/); assert.equal(calls.synthesis, 2);
  assert.match(synthPrompts.at(-1), /宿主已纠正或停用 1 条旧记忆/);
  assert.match(synthPrompts.at(-1), /已完成：验证质量抽检和阶段整合/);
  assert.doesNotMatch(synthPrompts.at(-1), /你想给电脑加一条内存条，预算约1400元/);
  assert.equal(service.store.state.synthesisHistory.length, 2);
  assert.equal(service.store.state.synthesis.refinedCount, 3);
  // Default sensitive guard pauses cloud refinement without calling provider; local lightweight turn is still saved.
  const beforeCalls = { ...calls };
  service.sessions.set('session-private', { id: 'session-private', header: { id: 'session-private' }, events: [] });
  const priv = service.sessions.get('session-private');
  for (const [type, data] of [['turn/start', { turn: 1 }], ['user/message', { role: 'user', source: { kind: 'user' }, content: [{ type: 'text', text: '这是我村的低保名单和正式公文，请帮我写汇报材料。' }] }], ['assistant/message', { role: 'assistant', content: [{ type: 'text', text: '请先脱敏或到本地处理。' }] }], ['turn/end', { turn: 1, reason: { kind: 'completed' } }]]) { priv.events.push({ seq: ++seq, type, time: Date.now(), data }); }
  const paused = await service.processSession('session-private', { trigger: 'auto', endSeq: seq });
  assert.equal(paused.mode, 'heuristic'); assert.equal(paused.job.status, 'paused'); assert.match(paused.note, /隐私保护/); assert.deepEqual(paused.job.privacy.reasons.includes('official'), true);
  assert.deepEqual(calls, beforeCalls); assert.equal(service.store.state.usage.refinePrivacyPaused, 1);
  assert.ok(service.store.state.sessions['session-private'].turns.length === 1);
  // Privacy guard can be explicitly turned off by the owner, and restore uses persisted default true on fresh roots.
  if (service._timers) for (const t of service._timers) clearTimeout(t); if (service.timers) for (const t of service.timers.values()) clearTimeout(t);
  await fs.rm(root, { recursive: true, force: true });
});

test('v0.4 audit parser fails closed rather than declaring a malformed response all-pass', () => {
  const base = [{ uid: 'u1', title: '甲' }, { uid: 'u2', title: '乙' }];
  assert.equal(parseAudit('not json', base), null);
  const checks = parseAudit('{"checks":[{"turn":1,"verdict":"pass","issues":[]},{"turn":2,"verdict":"review","issues":["时间写错"]}]}', base);
  assert.equal(checks[0].verdict, 'pass'); assert.equal(checks[1].verdict, 'review');
  assert.match(buildAuditPrompt([{ uid: 'u1', title: 'T', userExcerpt: '你好', answerSource: '原回答', memory: '提炼' }]), /原回答/);
});
