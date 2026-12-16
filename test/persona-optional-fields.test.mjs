import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import vm from 'node:vm'
import { parseHTML } from 'linkedom'

// 1.3.10 回归：suggestions / risk 是可选字段。缺字段 = 少一张卡，渲染器不得补
// 「（本条回复未给出建议 / 风险说明）」占位卡。走真实 lib/client.js + __test.decorate。
const clientSource = readFileSync('lib/client.js', 'utf8')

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
const envelopeRaw = (raw) => '<div class="md-code-block"><div class="bannerWrap"><div data-code-block-banner><span class="_heading_persona">persona</span></div></div><div data-code-block-content><pre>' + raw + '</pre></div></div>'

function render(html) {
  const flow = document.createElement('div')
  flow.setAttribute('data-chat-flow-kind', 'assistant-step')
  flow.setAttribute('data-chat-node-key', 'optional-fields-' + Math.random())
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

const cardTypes = (markdown) => [...markdown.querySelectorAll('[data-dsh-structured-card-type]')]
  .map((element) => element.getAttribute('data-dsh-structured-card-type'))
const bodyText = (markdown) => markdown.textContent.replace(/\s+/g, ' ')

function assertNoGhostCard(markdown) {
  assert.doesNotMatch(bodyText(markdown), /本条回复未给出/, '不得补「（本条回复未给出…）」假卡')
  assert.equal(markdown.querySelectorAll('.md-code-block').length, 0, '原始 JSON 块必须被消费')
  assert.equal(markdown.getAttribute('data-dsh-persona-error'), null, '可选字段缺失不算内容合同错误')
}

const base = { version: 1, kind: 'normal', conclusion: { lead: '结论' } }

test('1.3.10 缺 risk：只少风险卡，不补占位卡', () => {
  const markdown = render(envelope({ ...base, suggestions: ['建议一'] }))
  assert.deepEqual(cardTypes(markdown), ['conclusion', 'next'])
  assertNoGhostCard(markdown)
  assert.match(bodyText(markdown), /建议一/)
})

test('1.3.10 缺 suggestions：只少建议卡，不补占位卡', () => {
  const markdown = render(envelope({ ...base, risk: '风险一' }))
  assert.deepEqual(cardTypes(markdown), ['conclusion', 'risk'])
  assertNoGhostCard(markdown)
  assert.match(bodyText(markdown), /风险一/)
})

test('1.3.10 suggestions 为 []：0 条合法，不出建议卡', () => {
  const markdown = render(envelope({ ...base, suggestions: [], risk: '风险一' }))
  assert.deepEqual(cardTypes(markdown), ['conclusion', 'risk'])
  assertNoGhostCard(markdown)
})

test('1.3.10 risk 为空串：显式无风险，不出风险卡', () => {
  const markdown = render(envelope({ ...base, suggestions: ['建议一'], risk: '' }))
  assert.deepEqual(cardTypes(markdown), ['conclusion', 'next'])
  assertNoGhostCard(markdown)
})

test('1.3.10 suggestions / risk 都缺：只出结论卡', () => {
  const markdown = render(envelope(base))
  assert.deepEqual(cardTypes(markdown), ['conclusion'])
  assertNoGhostCard(markdown)
})

test('1.3.10 完整信封：结论 / 建议 / 风险三卡齐全（基线）', () => {
  const markdown = render(envelope({ ...base, suggestions: ['建议一'], risk: '风险一' }))
  assert.deepEqual(cardTypes(markdown), ['conclusion', 'next', 'risk'])
  assertNoGhostCard(markdown)
})

test('1.3.10 table 缺 suggestions：表格照出，不补建议卡', () => {
  const markdown = render(envelope({
    version: 1,
    kind: 'table',
    conclusion: { lead: '摘要' },
    risk: '风险一',
    table: { head: ['项', '状态'], rows: [['A', '通过']] },
  }))
  assert.deepEqual(cardTypes(markdown), ['conclusion', 'risk'])
  assert.equal(markdown.querySelectorAll('table').length, 1, '表格必须照常渲染')
  assertNoGhostCard(markdown)
})

test('1.3.10 截断信封缺 suggestions / risk：与完整 JSON 一致，只出已有卡', () => {
  const truncated = '{"version":1,"kind":"normal","conclusion":{"lead":"结论","body":"正文"}'
  const markdown = render(envelopeRaw(truncated))
  assert.deepEqual(cardTypes(markdown), ['conclusion'])
  assertNoGhostCard(markdown)
  assert.match(bodyText(markdown), /正文/)
})

test('1.4.5 M8：宽松路径 20 个 emoji innerOs 按码点口径保留（修复前 UTF-16 口径静默丢）', () => {
  const emoji = '💭'.repeat(20)
  const markdown = render(envelopeRaw('{"version":1,"kind":"normal","conclusion":{"lead":"结论"},"suggestions":["建议"],"risk":"风险","innerOs":"' + emoji + '","extra":1}'))
  assert.equal(markdown.getAttribute('data-dsh-persona-kind'), 'normal')
  const suffix = [...markdown.querySelectorAll('.dss-persona-suffix')].find((node) => node.textContent.includes('💭'))
  assert.ok(suffix, '💭 内心OS 不得因 emoji 计长口径丢失')
})

test('1.4.5 M9：宽松路径行比表头长时放弃修复并出说明，不静默截列', () => {
  // 修复前：lenient 静默截掉第 3 列，无任何提示。修复后整表放弃修复 → droppedTable note。
  const longRow = envelopeRaw('{"version":1,"kind":"table","conclusion":{"lead":"表结论"},"table":{"head":["项","状态"],"rows":[["A","通过","第三列"]]}}')
  const markdown = render(longRow)
  assert.match(bodyText(markdown), /表格字段不合合同/, '必须出现放弃修复的说明，不得静默截列')
  assert.match(bodyText(markdown), /表结论/, '结论卡照常渲染')
})
