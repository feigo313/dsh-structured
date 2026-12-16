import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import vm from 'node:vm'
import { parseHTML } from 'linkedom'

const source = readFileSync('src/client.js', 'utf8')

function boot(html) {
  const { window, document } = parseHTML(`<!doctype html><html><head></head><body>${html}</body></html>`)
  const observers = []
  let definition = null
  class Observer {
    constructor(callback) {
      this.callback = callback
      observers.push(this)
    }
    observe() {}
    disconnect() {}
  }
  const sandbox = {
    window: { __ModuleLoader__: { load(value) { definition = value } } },
    document,
    MutationObserver: Observer,
    requestAnimationFrame: (fn) => { fn(); return 1 },
    cancelAnimationFrame: () => {},
    setTimeout,
    clearTimeout,
    console,
  }
  sandbox.globalThis = sandbox
  vm.runInNewContext(source, sandbox)
  const plugin = definition.factory()
  plugin.apply({
    inject(_services, callback) {
      callback({ configForms: { get: () => null }, effect: (fn) => fn() })
    },
    effect: (fn) => fn(),
  })
  return { document, observers, plugin }
}

const markdown = (id, inner) => `<div class="_markdown_${id}">${inner}</div>`
const riskCard = (id, body = '正文') => `<blockquote id="${id}"><p><strong>风险</strong><br>${body}</p></blockquote>`

test('增量扫描：mutation 只重扫所在 markdown 容器，不触发整页扫描', () => {
  const { document, observers } = boot(
    markdown('a', riskCard('a1')) + markdown('b', riskCard('b1')),
  )
  const a1 = document.getElementById('a1')
  const b1 = document.getElementById('b1')
  assert.equal(a1.getAttribute('data-dsh-structured-card'), '1')
  assert.equal(b1.getAttribute('data-dsh-structured-card'), '1')

  // 人为制造 B 的“陈旧状态”；若发生整页重扫，它会被重新装饰成卡片。
  for (const attr of ['data-dsh-structured-card', 'data-dsh-structured-card-type', 'data-dsh-structured-tone']) {
    b1.removeAttribute(attr)
  }

  const wrapper = document.createElement('blockquote')
  wrapper.id = 'a2'
  wrapper.innerHTML = '<p><strong>下一步</strong><br>新内容</p>'
  document.querySelector('._markdown_a').appendChild(wrapper)
  observers[observers.length - 1].callback([
    { type: 'childList', target: document.querySelector('._markdown_a'), addedNodes: [wrapper] },
  ])

  assert.equal(wrapper.getAttribute('data-dsh-structured-card'), '1', '新增块应被装饰')
  assert.equal(wrapper.getAttribute('data-dsh-structured-card-type'), 'next')
  assert.equal(b1.getAttribute('data-dsh-structured-card'), null, '未变更的容器不应被整页重扫')
})

test('增量扫描：文本变化会重扫所在容器并清掉陈旧属性', () => {
  const { document, observers } = boot(markdown('c', '<blockquote id="c1"><p>普通引用</p></blockquote>'))
  const block = document.getElementById('c1')
  // 人为制造陈旧卡片属性；文本变化后应被清掉。
  block.setAttribute('data-dsh-structured-card', '1')
  block.setAttribute('data-dsh-structured-card-type', 'risk')
  block.setAttribute('data-dsh-structured-tone', 'warn')

  const text = document.createTextNode('，追加')
  block.querySelector('p').appendChild(text)
  observers[observers.length - 1].callback([
    { type: 'characterData', target: text, addedNodes: [] },
  ])

  assert.equal(block.getAttribute('data-dsh-structured-card'), null)
  assert.equal(block.getAttribute('data-dsh-structured-card-type'), null)
  assert.equal(block.getAttribute('data-dsh-structured-tone'), null)
})

test('增量扫描：新增消息容器（body 级）会被装饰', () => {
  const { document, observers } = boot(markdown('d', riskCard('d1')))
  const fresh = document.createElement('div')
  fresh.className = '_markdown_e'
  fresh.innerHTML = riskCard('e1')
  document.body.appendChild(fresh)
  observers[observers.length - 1].callback([
    { type: 'childList', target: document.body, addedNodes: [fresh] },
  ])

  const e1 = document.getElementById('e1')
  assert.equal(e1.getAttribute('data-dsh-structured-card'), '1')
  assert.equal(e1.getAttribute('data-dsh-structured-card-type'), 'risk')
})

const personaEnvelopeHtml = (raw) =>
  '<div class="md-code-block"><div class="bannerWrap"><div data-code-block-banner><span class="_heading_persona">persona</span></div></div><div data-code-block-content><pre>' + raw + '</pre></div></div>'
const enablePersona = (plugin) => plugin.__test.setPersonaModeConfig({
  personaEnabled: true,
  personaHeadEnabled: false,
  persona: JSON.stringify({ schema: 'dsh-structured/tone@1', style: '测试风格', skipIn: ['code', 'diff', 'error', 'short', 'table'] }),
  personaName: 'N',
  personaSignature: 'S',
  personaAvatar: '',
})
const buildFlow = (document, key, innerHtml) => {
  const flow = document.createElement('div')
  flow.setAttribute('data-chat-flow-kind', 'assistant-step')
  flow.setAttribute('data-chat-node-key', key)
  const slot = document.createElement('div')
  slot.setAttribute('data-slot', 'conversation.chat.node')
  const md = document.createElement('div')
  md.className = '_markdown_preview'
  md.innerHTML = innerHtml
  slot.appendChild(md)
  flow.appendChild(slot)
  document.body.appendChild(flow)
  return { flow, md }
}

test('1.4.5 M5：信封渲染后宿主追加内容，再 decorate 必须补装饰且内容存活', () => {
  const { document, plugin } = boot('')
  enablePersona(plugin)
  const { flow, md } = buildFlow(document, 'm5-append', personaEnvelopeHtml('{"version":1,"kind":"normal","conclusion":{"lead":"结论"},"suggestions":["建议"]}'))
  plugin.__test.decorate(flow)
  assert.equal(md.getAttribute('data-dsh-persona-kind'), 'normal')
  md.insertAdjacentHTML('beforeend', '<p>表格结论：追加的结论</p>'
    + '<div class="md-code-block"><div class="bannerWrap"><div data-code-block-banner><span class="_heading_powershell">powershell</span></div></div><div data-code-block-content><pre>Get-Process</pre></div></div>')
  plugin.__test.decorate(md)
  const newBlock = [...md.querySelectorAll('.md-code-block')].find((block) => block.textContent.includes('Get-Process'))
  assert.ok(newBlock, '追加的代码块必须存活（M1 口径：不是 persona 子树就不摘）')
  assert.equal(newBlock.getAttribute('data-dsh-structured-code'), '1', '追加的代码块必须被装饰（修复前缓存早退裸奔）')
  assert.ok(newBlock.querySelector('.dss-copy'), '追加的代码块必须有复制按钮')
  const newP = [...md.querySelectorAll('p')].find((p) => p.textContent.includes('追加的结论'))
  assert.equal(newP?.getAttribute('data-dsh-structured-lead'), 'table', '追加的段落必须被装饰')
  assert.equal(md.getAttribute('data-dsh-persona-kind'), 'normal', 'kind 属性重估后保持一致')
  assert.ok(md.querySelector('[data-dsh-structured-card-type]'), '卡片仍在')
})

test('1.4.5 M5（A-C2）：宿主整体替换内容后 decorate 必须重估，新内容存活且被装饰', () => {
  const { document, plugin } = boot('')
  enablePersona(plugin)
  const { flow, md } = buildFlow(document, 'm5-replace', personaEnvelopeHtml('{"version":1,"kind":"normal","conclusion":{"lead":"结论"},"suggestions":["建议"]}'))
  plugin.__test.decorate(flow)
  assert.equal(md.getAttribute('data-dsh-persona-kind'), 'normal')
  // 模拟宿主虚拟列表复用同一元素、换成一条完全无关的新消息。
  md.innerHTML = '<p>完全不同的新消息内容</p>'
    + '<div class="md-code-block"><div class="bannerWrap"><div data-code-block-banner><span class="_heading_json">json</span></div></div><div data-code-block-content><pre>{ "fresh": true }</pre></div></div>'
  plugin.__test.decorate(md)
  assert.match(md.textContent, /完全不同的新消息内容/, '新内容存活')
  const freshBlock = [...md.querySelectorAll('.md-code-block')].find((block) => block.textContent.includes('"fresh"'))
  assert.equal(freshBlock?.getAttribute('data-dsh-structured-code'), '1', '新块必须被装饰（修复前陈旧缓存不重估）')
  assert.equal(md.getAttribute('data-dsh-persona-kind'), 'normal', 'kind 属性重估（重设）而非沿用陈旧值不刷新')
})

test('1.4.5 M13：单个毒元素抛错不得中断整批渲染，后续 markdown 照常出卡', () => {
  const { document, plugin } = boot('')
  enablePersona(plugin)
  const { flow } = buildFlow(document, 'm13-first', personaEnvelopeHtml('{"version":1,"kind":"short","text":"第一条"}'))
  const stage = flow.querySelector('[data-slot="conversation.chat.node"]').parentElement
  const poison = document.createElement('div')
  poison.className = 'poison_markdown_x'
  Object.defineProperty(poison, 'getAttribute', { get() { throw new Error('simulated host DOM anomaly') } })
  const victim = document.createElement('div')
  victim.className = 'victim_markdown_x'
  victim.innerHTML = personaEnvelopeHtml('{"version":1,"kind":"short","text":"第三条"}')
  stage.appendChild(poison)
  stage.appendChild(victim)
  plugin.__test.decorate(flow)
  assert.equal(victim.getAttribute('data-dsh-persona-kind'), 'short', '毒元素之后的 markdown 必须照常渲染（修复前批次中断）')
})

test('1.4.5 M14：无闭合 <persona 的毒文本线性扫描，400KB 单次 decorate <800ms；真字面量信封语义不变', () => {
  const { document, plugin } = boot('')
  enablePersona(plugin)
  // 毒输入 = 仲裁 M14 斜率矩阵点位（opens=4000 × tail=400KB，修复前实测 ~973ms，
  // opens=20000/2MB 达 27s）。修复后线性扫描单毫秒级；断言取 800ms 粗粒度防 CI 抖动
  //（实测 <5ms，余量 ~160 倍；若回归二次方，该点位会立刻击穿阈值）。
  const poison = '<persona>'.repeat(4000) + 'x'.repeat(400 * 1024 - 4000 * 9)
  const { flow, md } = buildFlow(document, 'm14-poison', '')
  md.textContent = poison
  const started = Date.now()
  plugin.__test.decorate(flow)
  const elapsed = Date.now() - started
  assert.ok(elapsed < 800, `400KB 毒输入 decorate 耗时 ${elapsed}ms 必须 <800ms（标定：修复前 ~973ms，修复后 ~2ms）`)

  // 语义护栏：真 <persona>…</persona> 字面量信封（文本节点 + 大小写变体闭合）照常渲染。
  const literal = buildFlow(document, 'm14-literal',
    '<p>&lt;persona&gt;{"version":1,"kind":"short","text":"字面量信封"}&lt;/PERSONA&gt;</p>')
  plugin.__test.decorate(literal.flow)
  assert.equal(literal.md.getAttribute('data-dsh-persona-kind'), 'short', '字面量信封按合同出卡')
  assert.match(literal.md.textContent, /字面量信封/)
  assert.doesNotMatch(literal.md.textContent, /<persona/i, '原文标签摘除')
})
