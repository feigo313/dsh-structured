import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import test from 'node:test'

test('构建产物：banner + src，persona JSON 与 docs 精确一致', () => {
  const whaleDoc = JSON.parse(readFileSync('docs/1.0-PERSONA-WHALE.json', 'utf8'))
  const extractInjected = (lib) => {
    const line = lib.split(/\r?\n/).find((item) => item.includes('const PERSONA_WHALE_JSON ='))
    assert.ok(line, 'missing injected persona constant')
    const literal = line.slice(line.indexOf('= ') + 2).trim()
    return JSON.parse(JSON.parse(literal))
  }
  const hostSrc = readFileSync('src/index.js', 'utf8')
  const hostLib = readFileSync('lib/index.js', 'utf8')
  assert.match(hostLib.split('\n')[0], /^\/\/ Generated from src\/index\.js/)
  assert.doesNotMatch(hostLib, /const PERSONA_WHALE_JSON = '__DSH_STRUCTURED_WHALE_JSON__'/)
  assert.deepEqual(extractInjected(hostLib), whaleDoc)
  assert.equal(hostLib.split(/\r?\n/).filter((line) => line.startsWith('// Generated')).length, 1)

  const clientSrc = readFileSync('src/client.js', 'utf8')
  const clientLib = readFileSync('lib/client.js', 'utf8')
  assert.match(clientLib.split('\n')[0], /^\/\/ Generated from src\/client\.js/)
  assert.doesNotMatch(clientLib, /const PERSONA_WHALE_JSON = '__DSH_STRUCTURED_WHALE_JSON__'/)
  assert.deepEqual(extractInjected(clientLib), whaleDoc)

  const marker = "const PERSONA_WHALE_JSON = '__DSH_STRUCTURED_WHALE_JSON__'"
  const normalize = (lib) => lib.replace(/\r\n/g, '\n').replace(/const PERSONA_WHALE_JSON = ".*"/, marker)
  assert.equal(normalize(hostLib).split('\n').slice(2).join('\n'), hostSrc.replace(/\r\n/g, '\n'))
  assert.equal(normalize(clientLib).split('\n').slice(2).join('\n'), clientSrc.replace(/\r\n/g, '\n'))
})

test('市场模板：tarball 指向 package.json 当前版本（防照抄回退 listing）', () => {
  const pkg = JSON.parse(readFileSync('package.json', 'utf8'))
  const yml = readFileSync('marketplace/data/plugins/feigo313__dsh-structured.yml', 'utf8')
  const tarballLine = yml.split(/\r?\n/).find((line) => line.startsWith('tarball:'))
  assert.ok(tarballLine, 'marketplace yml 缺 tarball 行')
  const expected = `releases/download/v${pkg.version}/dsh-structured-${pkg.version}.tgz`
  assert.ok(
    tarballLine.includes(expected),
    `市场模板 tarball 应指向 v${pkg.version}；发版必改 marketplace/data/plugins/feigo313__dsh-structured.yml（当前：${tarballLine.trim()}）`,
  )
})

test('lib 一致性：提交的 lib 与 src 构建产物一致（pretest 重建后对拍 git HEAD，防静默自愈）', () => {
  const run = (args) => spawnSync('git', args, { encoding: 'utf8' })
  if (run(['--version']).status !== 0) return // 无 git 环境（npm 包安装目录等）跳过
  // src 有未提交修改（正常开发流）时，重建后的 lib 与 HEAD 的差异属于预期，HEAD 对拍无意义，跳过；
  // 干净检出的真正门禁是 CI 的 build+diff 步骤（ci.yml「Committed lib must match src」）。
  if (run(['diff', '--quiet', 'HEAD', '--', 'src/']).status !== 0) return
  const libDiff = run(['diff', '--quiet', 'HEAD', '--', 'lib/'])
  // status 0=无差异；1=有差异（提交的 lib ≠ build(src)，即提交漂移）；其它（如 128）= git 自身异常，不作漂移判定。
  if (libDiff.status !== 0 && libDiff.status !== 1) return
  assert.equal(
    libDiff.status,
    0,
    '提交的 lib/ 与 src/ 构建产物不一致：pretest 重建 lib/ 后与 git HEAD 出现差异。' +
    '请把重建后的 lib/ 与 src/ 一起提交（node scripts/build.mjs && git add lib/），不要只提交 src/。',
  )
})
