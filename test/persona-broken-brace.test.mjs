import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import vm from 'node:vm'
import { parseHTML } from 'linkedom'

// 1.4.5 回归：模型会把信封少写一层闭括号（实测 session-f9dcf1d0，E:\Basalt，18 条信封
// 12 条如此——points 数组结束后直接跟 "explanation"，conclusion 的 } 漏写）。
// 修复前：JSON.parse 失败后，非流式路径的候选循环与流式结束后的宽限回调都拿不到
// suggestions / explanation / innerOs（补括号后它们嵌在 conclusion 里、根级缺键），
// 最终走正则抢救，只渲染加粗 lead ＋建议列表。修复后：补齐括号＋把误嵌进 conclusion
// 的根级字段提回根级，严格候选与宽松还原都出全卡。
// 夹具 = 该会话逐字原文（test/fixtures/broken-brace-envelope*.txt），不做任何改写。
const clientSource = readFileSync('lib/client.js', 'utf8')
const brokenNormal = readFileSync('test/fixtures/broken-brace-envelope.txt', 'utf8')
const brokenTable = readFileSync('test/fixtures/broken-brace-envelope-table.txt', 'utf8')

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
  const warns = []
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
    console: { info() {}, warn: (...parts) => warns.push(parts.join(' ')), error() {} },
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
  return { document, plugin, warns }
}

const envelopeBlock = (raw) => '<div class="md-code-block"><div class="bannerWrap"><div data-code-block-banner><span class="_heading_persona">persona</span></div></div><div data-code-block-content><pre>' + raw + '</pre></div></div>'

function render(harness, html, { streaming = false } = {}) {
  const { document, plugin } = harness
  const flow = document.createElement('div')
  flow.setAttribute('data-chat-flow-kind', 'assistant-step')
  flow.setAttribute('data-chat-node-key', 'broken-brace-' + Math.random())
  const stage = document.createElement('div')
  // personaIsStreaming 靠祖先 [data-streaming] 判断；流式期间宿主带着这个属性。
  if (streaming) stage.setAttribute('data-streaming', 'true')
  const slot = document.createElement('div')
  slot.setAttribute('data-slot', 'conversation.chat.node')
  const markdown = document.createElement('div')
  markdown.className = '_markdown_preview'
  markdown.innerHTML = html
  slot.appendChild(markdown)
  stage.appendChild(slot)
  flow.appendChild(stage)
  document.body.appendChild(flow)
  plugin.__test.decorate(flow)
  plugin.__test.flushPersonaErrors()
  return { markdown, stage }
}

const cardTypes = (markdown) => [...markdown.querySelectorAll('[data-dsh-structured-card-type]')]
  .map((element) => element.getAttribute('data-dsh-structured-card-type'))
const bodyText = (markdown) => markdown.textContent.replace(/\s+/g, ' ')

test('缺一层闭括号（normal）：非流式直接渲染也必须出全卡', () => {
  const harness = makeHarness()
  const { markdown } = render(harness, envelopeBlock(brokenNormal))
  assert.equal(markdown.querySelectorAll('.md-code-block').length, 0, '原始 JSON 块必须被消费')
  const text = bodyText(markdown)
  assert.match(text, /MTP 草稿上限/, 'points（结论要点）不得丢失')
  assert.match(text, /像替身写手/, 'explanation（讲解卡）不得丢失')
  assert.match(text, /两项都保持现状/, 'suggestions（建议卡）不得丢失')
  assert.match(text, /守着两个默认值也算功劳的话，快谢我/, 'innerOs 不得丢失')
  assert.equal(markdown.querySelector('.dss-persona-note'), null, '不得出现降级说明')
  assert.equal(markdown.getAttribute('data-dsh-persona-kind'), 'normal')
  assert.ok(cardTypes(markdown).includes('conclusion'))
  assert.ok(cardTypes(markdown).includes('next'))
})

test('缺一层闭括号（normal）：流式期间先待定，宽限回调结束流式后仍要出全卡', () => {
  const harness = makeHarness()
  const { markdown, stage } = render(harness, envelopeBlock(brokenNormal), { streaming: true })
  // 流式期间：修复成功但宿主仍在流式 → 进入待定窗口，不动宿主内容。
  assert.equal(markdown.querySelectorAll('.md-code-block').length, 1, '流式期间保持宿主内容')
  assert.equal(markdown.getAttribute('data-dsh-persona-pending'), '1')
  assert.deepEqual(cardTypes(markdown), [], '流式期间不得抢先出卡（宿主原始 JSON 还在，属于待定内容）')
  // 宿主完成：流式属性消失，宽限回调触发 → 必须按全卡渲染，不许掉进降级排版。
  stage.removeAttribute('data-streaming')
  pluginFlush(harness)
  assert.equal(markdown.querySelectorAll('.md-code-block').length, 0, 'JSON 必须被消费')
  const text = bodyText(markdown)
  assert.match(text, /MTP 草稿上限/, '宽限回调路径的 points 不得丢失')
  assert.match(text, /像替身写手/, '宽限回调路径的 explanation 不得丢失')
  assert.match(text, /两项都保持现状/, '宽限回调路径的 suggestions 不得丢失')
  assert.match(text, /守着两个默认值也算功劳的话，快谢我/, '宽限回调路径的 innerOs 不得丢失')
  assert.equal(markdown.getAttribute('data-dsh-persona-pending'), null, '待定属性必须清掉')
  assert.equal(markdown.querySelector('.dss-persona-note'), null)
})

test('缺一层闭括号（table）：补齐后 table / risk / innerOs 全部回到根级并渲染', () => {
  const harness = makeHarness()
  const { markdown } = render(harness, envelopeBlock(brokenTable))
  assert.equal(markdown.querySelectorAll('.md-code-block').length, 0)
  const text = bodyText(markdown)
  assert.match(text, /内存缓存/, '表格行不得丢失')
  assert.match(text, /磁盘缓存改 16 GiB/, 'suggestions 不得丢失')
  assert.match(text, /九牛一毛/, 'risk 不得丢失')
  assert.match(text, /连衣帽间都替你管上了/, 'innerOs 不得丢失')
  assert.ok(markdown.querySelector('table'), 'table 必须渲染')
  assert.equal(markdown.getAttribute('data-dsh-persona-kind'), 'table')
  assert.ok(cardTypes(markdown).includes('risk'))
})

test('正常信封不受影响：合法 JSON 照常出卡', () => {
  const harness = makeHarness()
  const valid = '{"version":1,"kind":"normal","conclusion":{"lead":"结论一句话","points":["要点甲","要点乙"]},"suggestions":["建议一"],"risk":"风险一句","innerOs":"内心一句"}'
  const { markdown } = render(harness, envelopeBlock(valid))
  assert.equal(markdown.querySelectorAll('.md-code-block').length, 0)
  const text = bodyText(markdown)
  assert.match(text, /结论一句话/)
  assert.match(text, /要点甲/)
  assert.match(text, /要点乙/)
  assert.match(text, /建议一/)
  assert.match(text, /风险一句/)
  assert.match(text, /内心一句/)
  assert.equal(markdown.querySelector('.dss-persona-note'), null)
})

test('真截断（字符串没写完）仍走宽松还原，不崩、不露原始 JSON', () => {
  const harness = makeHarness()
  const truncated = '{"version":1,"kind":"normal","conclusion":{"lead":"半截结论'
  const { markdown } = render(harness, envelopeBlock(truncated))
  assert.equal(markdown.querySelectorAll('.md-code-block').length, 0, '原始 JSON 块不得露出')
  assert.match(bodyText(markdown), /半截结论/)
})

test('1.4.5 M3：截断点落在未闭合 [ 内时按栈补 ]，points / suggestions / table 整组救回', () => {
  const harness = makeHarness()
  // points 数组截断：修复前补 } 出 ["a"}} 非法 JSON → legacy、要点整组丢失。
  const pointsCut = render(harness, envelopeBlock('{"version":1,"kind":"normal","conclusion":{"lead":"结论一句话","points":["要点甲"'))
  assert.equal(pointsCut.markdown.getAttribute('data-dsh-persona-kind'), 'normal', '数组截断补 ] 后按正常信封渲染')
  assert.match(bodyText(pointsCut.markdown), /要点甲/, 'points 不得丢失')
  assert.ok(cardTypes(pointsCut.markdown).includes('conclusion'))
  // suggestions 数组截断：出建议卡（修复前降级成裸 <ol>）。
  const sugCut = render(harness, envelopeBlock('{"version":1,"kind":"normal","conclusion":{"lead":"结论一句话"},"suggestions":["建议一"'))
  assert.equal(sugCut.markdown.getAttribute('data-dsh-persona-kind'), 'normal')
  assert.ok(cardTypes(sugCut.markdown).includes('next'), '建议必须出建议卡')
  assert.match(bodyText(sugCut.markdown), /建议一/)
  // table.rows 截断：表格整组渲染（修复前 legacy、表格整体不渲染）。
  const tableCut = render(harness, envelopeBlock('{"version":1,"kind":"table","conclusion":{"lead":"表结论"},"table":{"head":["项","状态"],"rows":[["A","通过"'))
  assert.equal(tableCut.markdown.getAttribute('data-dsh-persona-kind'), 'table')
  assert.ok(tableCut.markdown.querySelector('table'), '表格必须渲染')
  assert.match(bodyText(tableCut.markdown), /通过/, '行内容不得丢失')
})

test('1.4.5 M10：字符串以悬空反斜杠截断，去掉悬空转义后补引号出卡', () => {
  const harness = makeHarness()
  // 修复前：补上的引号被 \ 转义、字符串永不闭合，全部候选失效 → 块被消费、无卡。
  const cut = render(harness, envelopeBlock('{"version":1,"kind":"short","text":"半截结论\\'))
  assert.equal(cut.markdown.getAttribute('data-dsh-persona-kind'), 'short')
  assert.match(bodyText(cut.markdown), /半截结论/, '截断前已有的文字不得丢失')
  assert.equal(cut.markdown.querySelectorAll('.md-code-block').length, 0)
})

test('1.4.5 M20：text 内藏不可见字符时 position 切片按 rawText 坐标校正', () => {
  const harness = makeHarness()
  // 修复前：JSON.parse 的 position 按 rawText 计，切片却用 cleaned（少 k 个字符），
  // 多切的垃圾让候选全败 → legacy。1 个 / 2 个 ZWSP 两种错位都要救回。
  for (const zwspCount of [1, 2]) {
    const dirty = '{"version":1,"kind":"short","text":"短' + '\u200b'.repeat(zwspCount) + '答内容"} , 5'
    const { markdown } = render(harness, envelopeBlock(dirty))
    assert.equal(markdown.getAttribute('data-dsh-persona-kind'), 'short', 'ZWSP×' + zwspCount + ' 不得击穿抢救')
    const clean = bodyText(markdown).replaceAll('\u200b', '')
    assert.match(clean, /短答内容/, 'ZWSP×' + zwspCount + ' 出短答卡')
  }
})

function pluginFlush(harness) {
  harness.plugin.__test.flushPersonaErrors()
}
