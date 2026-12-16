import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import vm from 'node:vm'
import { parseHTML } from 'linkedom'
import { EMOJI_SEED_POOL, personaTailReminder, pickEmojiSeeds } from '../src/index.js'

// 1.4.2 回归：模型把插件已渲染的序号又写进条目正文（「A 镜11…」「1 镜11…」），
// 渲染后出现两套编号。走真实 lib/client.js + __test.decorate 验证剥离与不误伤。
const clientSource = readFileSync('lib/client.js', 'utf8')
const clientSrcText = readFileSync('src/client.js', 'utf8')

function makeHarness() {
  const { document } = parseHTML('<!doctype html><html><head></head><body></body></html>')
  const baseCreate = document.createElement.bind(document)
  document.createElement = (tag) => {
    if (tag === 'canvas') {
      return {
        width: 0,
        height: 0,
        getContext: () => ({ drawImage() {} }),
        toDataURL: () => 'data:image/jpeg;base64,AAAA',
      }
    }
    return baseCreate(tag)
  }
  let definition = null
  const window = {
    __ModuleLoader__: { load(value) { definition = value } },
    localStorage: { getItem: () => null, setItem() {}, removeItem() {}, clear() {} },
    confirm: () => true,
  }
  class FakeMutationObserver {
    constructor(callback) { this.callback = callback }
    observe() {}
    disconnect() {}
  }
  vm.runInNewContext(clientSource, {
    window,
    document,
    TextEncoder,
    MutationObserver: FakeMutationObserver,
    requestAnimationFrame: (fn) => { fn(); return 0 },
    cancelAnimationFrame() {},
    setTimeout: () => 0,
    clearTimeout() {},
    console: { info() {}, warn() {}, error() {} },
  }, { filename: 'lib/client.js' })
  const node = (type, props) => ({ type, props: props ?? {} })
  const fakeRequire = (spec) => {
    if (spec === 'react/jsx-runtime') return { jsx: node, jsxs: node }
    if (spec === 'react') return { useState: (value) => [value, () => {}] }
    if (spec === '@deepseek-ai/dsh-client-ui-primitives') {
      return { Switch: (props) => node('Switch', props), SegmentedControl: (props) => node('SegmentedControl', props) }
    }
    throw new Error('unexpected require ' + spec)
  }
  const plugin = definition.factory(fakeRequire)
  plugin.apply({
    inject(_services, callback) {
      callback({
        configForms: { get: () => null },
        slots: { inject: () => () => {}, register: () => () => {} },
      })
    },
    effect(fn) {
      const result = fn()
      return typeof result === 'function' ? result : () => {}
    },
  })
  plugin.__test.setPersonaModeConfig({
    personaEnabled: true,
    personaHeadEnabled: false,
    persona: JSON.stringify({
      schema: 'dsh-structured/tone@1',
      style: '测试风格',
      skipIn: ['code', 'diff', 'error', 'short', 'table'],
    }),
    personaName: 'N',
    personaSignature: 'S',
    personaAvatar: '',
  })
  return { document, plugin }
}

const { document, plugin } = makeHarness()

const envelope = (payload) => '<div class="md-code-block"><div class="bannerWrap"><div data-code-block-banner><span class="_heading_persona">persona</span><div class="_actions_persona"></div></div></div><div data-code-block-content><pre>' + JSON.stringify(payload) + '</pre></div></div>'

function render(html) {
  const flow = document.createElement('div')
  flow.setAttribute('data-chat-flow-kind', 'assistant-step')
  flow.setAttribute('data-chat-node-key', 'index-dup-' + Math.random())
  const slot = document.createElement('div')
  slot.setAttribute('data-slot', 'conversation.chat.node')
  const markdown = document.createElement('div')
  markdown.className = '_markdown_preview'
  markdown.innerHTML = html
  slot.appendChild(markdown)
  flow.appendChild(slot)
  document.body.appendChild(flow)
  plugin.__test.decorate(flow)
  plugin.__test.flushPersonaErrors()
  return markdown
}

const texts = (markdown, selector) => [...markdown.querySelectorAll(selector)].map((element) => element.textContent.trim())

test('1.4.5 M4 取舍：要点空格形 A/B/C/D 前缀按语义正文保留，不再剥离', () => {
  const markdown = render(envelope({
    version: 1,
    kind: 'normal',
    conclusion: {
      lead: '镜11–14 已复核',
      points: ['A 镜11 现在有前因后果了', 'B 镜12 全程不跑偏', 'C 镜13 别改', 'D 镜14 收尾重复'],
    },
  }))
  const points = texts(markdown, 'ol.dss-points li')
  assert.equal(points.length, 4)
  // M4（仲裁定案）：空格不再算分隔符。「A 方案更稳」这类语义开头与模型自写序号在
  // 空格形态上完全同构，形态规则分不开；误剥丢语义不可逆，双序号噪音可逆——宁可噪音。
  assert.deepEqual(points, ['A 镜11 现在有前因后果了', 'B 镜12 全程不跑偏', 'C 镜13 别改', 'D 镜14 收尾重复'])
})

test('1.4.5 M4 取舍：建议空格形 1/2/3 前缀同样保留', () => {
  const markdown = render(envelope({
    version: 1,
    kind: 'normal',
    conclusion: { lead: '结论' },
    suggestions: ['1 镜13 收尾删掉那句 CTA', '2 镜12 断句', '3 镜11 十几个和五个对不上'],
  }))
  assert.deepEqual(texts(markdown, '.dss-card-next li'), [
    '1 镜13 收尾删掉那句 CTA',
    '2 镜12 断句',
    '3 镜11 十几个和五个对不上',
  ])
})

test('1.4.5 M4：语义开头（A 方案 / 1 个文件）成组出现也必须保留原文', () => {
  const markdown = render(envelope({
    version: 1,
    kind: 'normal',
    conclusion: { lead: '结论', points: ['A 方案更稳', 'B 方案省钱'] },
    suggestions: ['1 个文件待审', '2 条风险待确认'],
  }))
  assert.deepEqual(texts(markdown, 'ol.dss-points li'), ['A 方案更稳', 'B 方案省钱'])
  assert.deepEqual(texts(markdown, '.dss-card-next li'), ['1 个文件待审', '2 条风险待确认'])
})

test('1.4.5 M4：显式分隔序号（A、/ 1. / 2：）整组出现仍剥离', () => {
  const markdown = render(envelope({
    version: 1,
    kind: 'normal',
    conclusion: { lead: '结论', points: ['A、要点一', 'B、要点二'] },
    suggestions: ['1. 建议一', '2. 建议二', '3. 建议三'],
  }))
  assert.deepEqual(texts(markdown, 'ol.dss-points li'), ['要点一', '要点二'])
  assert.deepEqual(texts(markdown, '.dss-card-next li'), ['建议一', '建议二', '建议三'])
})

test('1.4.2 只有一条以 A 开头：判定为正常文本，不剥离', () => {
  const markdown = render(envelope({
    version: 1,
    kind: 'normal',
    conclusion: { lead: '结论', points: ['A 方案更稳', '第二处要改', '第三处要改'] },
  }))
  assert.deepEqual(texts(markdown, 'ol.dss-points li'), ['A 方案更稳', '第二处要改', '第三处要改'])
})

test('1.4.5 M4 取舍：只标了前两条（空格形占多数）也不剥，整组保留', () => {
  const markdown = render(envelope({
    version: 1,
    kind: 'normal',
    conclusion: { lead: '结论', points: ['A 第一条带前缀', 'B 第二条带前缀', '第三条没前缀', '第四条没前缀'] },
  }))
  assert.deepEqual(texts(markdown, 'ol.dss-points li'), ['A 第一条带前缀', 'B 第二条带前缀', '第三条没前缀', '第四条没前缀'])
})

test('1.4.2 只有一条建议且以 1 开头：单条不剥，保住正常正文', () => {
  const markdown = render(envelope({
    version: 1,
    kind: 'normal',
    conclusion: { lead: '结论' },
    suggestions: ['1 个 PR 还等着合并'],
  }))
  assert.deepEqual(texts(markdown, '.dss-card-next li'), ['1 个 PR 还等着合并'])
})

test('1.4.2 只有一条要点且以 A 开头：单条不剥', () => {
  const markdown = render(envelope({
    version: 1,
    kind: 'normal',
    conclusion: { lead: '结论', points: ['A 方案更稳一点'] },
  }))
  assert.deepEqual(texts(markdown, 'ol.dss-points li'), ['A 方案更稳一点'])
})

test('1.4.2 前缀与位置不对应（B 出现在第一条）：不剥离', () => {
  const markdown = render(envelope({
    version: 1,
    kind: 'normal',
    conclusion: { lead: '结论', points: ['B 不是第一条', 'C 也不是第二条'] },
  }))
  assert.deepEqual(texts(markdown, 'ol.dss-points li'), ['B 不是第一条', 'C 也不是第二条'])
})

test('1.4.2 编号规则写进合同：明确禁止条目自带序号', () => {
  const src = readFileSync('src/index.js', 'utf8')
  assert.match(src, /编号由插件渲染/)
  assert.match(src, /不得自己加/)
})

test('1.4.2 emoji 反重复：尾部提醒要求语义优先、跨轮换着用、不照抄锚点', () => {
  const reminder = personaTailReminder('风格', false, '甲', '乙', true)
  assert.match(reminder, /语义优先/)
  assert.match(reminder, /随机性/)
  assert.match(reminder, /不要把历史消息、风格原文、自称、署名里的表情当固定搭配沿用/)
  assert.match(reminder, /同一回复内不同卡不得用同一个表情/)
})

test('1.4.2 emoji 随机候选：每轮抽样互不重复、不同随机源给出不同组合', () => {
  const a = pickEmojiSeeds(6, () => 0.1)
  const b = pickEmojiSeeds(6, () => 0.9)
  assert.equal(a.length, 6)
  assert.equal(new Set(a).size, 6, '候选不得重复')
  assert.notDeepEqual(a, b, '不同随机源应给出不同组合')
  for (const seed of a) assert.ok(EMOJI_SEED_POOL.includes(seed), '候选必须来自参考池')
  assert.equal(pickEmojiSeeds(999).length, EMOJI_SEED_POOL.length, '超量请求按池大小截断')
})

test('1.4.2 emoji 候选写进本轮提醒：模型能看到本轮参考池', () => {
  const reminder = personaTailReminder('风格', false, '甲', '乙', true)
  assert.match(reminder, /本轮候选参考/)
  const seeds = reminder.match(/本轮候选参考 (.+?)（/)[1].split(' ')
  assert.equal(seeds.length, 6)
  for (const seed of seeds) assert.ok(EMOJI_SEED_POOL.includes(seed))
})

test('1.4.2 内置傲娇风格不再写死 🐳💗（避免被当范例照抄）', () => {
  assert.equal(clientSrcText.includes('🐳💗'), false, 'src 里不得残留写死的示例表情')
  assert.match(clientSrcText, /别每轮都用同一个/)
})
