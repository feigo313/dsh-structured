import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import {
  apply,
  EMOJI_SEED_POOL,
  emojiSeedsForTurn,
  personaTailReminder,
  REMINDER_NAME,
  TONE_SCHEMA,
} from '../src/index.js'

function isolate() {
  const home = mkdtempSync(join(tmpdir(), 'dsh-structured-turn-'))
  const saved = { home: process.env.DSH_HOME, dir: process.env.DSH_PROFILE_DIR, profile: process.env.DSH_PROFILE }
  process.env.DSH_HOME = home
  delete process.env.DSH_PROFILE_DIR
  delete process.env.DSH_PROFILE
  return {
    cleanup: () => {
      if (saved.home === undefined) delete process.env.DSH_HOME
      else process.env.DSH_HOME = saved.home
      if (saved.dir === undefined) delete process.env.DSH_PROFILE_DIR
      else process.env.DSH_PROFILE_DIR = saved.dir
      if (saved.profile === undefined) delete process.env.DSH_PROFILE
      else process.env.DSH_PROFILE = saved.profile
      rmSync(home, { recursive: true, force: true })
    },
  }
}

function fakeCtx() {
  const sections = []
  const ctx = {
    logger: { warn: () => {} },
    effect: (fn) => {
      const disposer = fn()
      return typeof disposer === 'function' ? disposer : () => {}
    },
    systemPrompt: {
      section: (section) => {
        sections.push(section)
        return () => {}
      },
      getSectionOrder: () => 9900,
    },
  }
  return { ctx, sections }
}

function reminderSection() {
  const { ctx, sections } = fakeCtx()
  const tone = JSON.stringify({
    schema: TONE_SCHEMA,
    prefix: '',
    userName: 'Boss',
    selfName: '本大小姐',
    style: '傲娇但关心',
    suffix: '',
  })
  apply(ctx, {
    defaultEnabled: true,
    personaEnabled: true,
    personaInnerOsEnabled: true,
    personaEmojiEnabled: true,
    persona: tone,
  })
  return sections.find((section) => section.name === REMINDER_NAME)
}

const agent = { id: 'session-stable', session: { id: 'session-stable', header: { delegationDepth: 0 } } }

test('1.4.7 同一回合各步骤的 reminder 文本逐字节不变，换回合才更换候选', () => {
  const box = isolate()
  try {
    const section = reminderSection()
    const turnOne = new AbortController()
    const first = section.text({ agent, signal: turnOne.signal })
    assert.match(first, /本轮候选参考/)
    for (let step = 0; step < 25; step += 1) {
      assert.equal(section.text({ agent, signal: turnOne.signal }), first, '同一 signal 的后续步骤必须同文')
    }
    // 预览 / 旧宿主不带 signal：沿用本会话最近一份候选，不能与已提交文本打架。
    assert.equal(section.text({ agent }), first, '无 signal 的求值必须复用会话最近候选')
    assert.equal(section.text({ agent, signal: turnOne.signal }), first, '无 signal 求值不得污染当前回合')
    // 新用户回合 = agent-loop 新的 AbortController；候选轮换，但只发生一次。
    const turnTwo = new AbortController()
    const second = section.text({ agent, signal: turnTwo.signal })
    assert.notEqual(second, first, '新回合应更换候选组合')
    for (let step = 0; step < 25; step += 1) {
      assert.equal(section.text({ agent, signal: turnTwo.signal }), second)
    }
  } finally {
    box.cleanup()
  }
})

test('1.4.7 emoji 候选：回合序号确定且轮换，未知 / 非法候选不破坏提醒', () => {
  const a = emojiSeedsForTurn(7)
  assert.deepEqual(emojiSeedsForTurn(7), a)
  assert.equal(a.length, 6)
  assert.equal(new Set(a).size, 6)
  for (const seed of a) assert.ok(EMOJI_SEED_POOL.includes(seed))
  assert.notDeepEqual(emojiSeedsForTurn(8), a)
  // 纯函数不再每步随机：不传候选连调两次得到同一串。
  assert.equal(personaTailReminder('傲娇但关心', true, '本大小姐', 'Boss', true), personaTailReminder('傲娇但关心', true, '本大小姐', 'Boss', true))
  // 显式传入时只用合法候选并去重。
  const fixed = personaTailReminder('傲娇但关心', false, '本大小姐', 'Boss', true, ['🔥', '🔥', '不存在', '💡'])
  assert.match(fixed, /本轮候选参考 🔥 💡（/)
})
