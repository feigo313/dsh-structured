import assert from 'node:assert/strict'
import { execSync } from 'node:child_process'
import { readdirSync, rmSync } from 'node:fs'
import test from 'node:test'

test('pack：鲸鱼娘 JSON/许可/署名随包，1.0 草稿不随包', () => {
  const before = new Set(readdirSync('.').filter((name) => /^dsh-structured-.*\.tgz$/.test(name)))
  const output = execSync('npm pack --json --ignore-scripts', { encoding: 'utf8', timeout: 120_000 })
  const parsed = JSON.parse(output)
  const files = parsed.flatMap((entry) => entry.files.map((file) => file.path.replaceAll('\\', '/')))
  for (const required of ['docs/1.0-PERSONA-WHALE.json', 'LICENSE-WHALE', 'NOTICE-WHALE']) {
    assert.ok(files.includes(required), `pack missing ${required}`)
  }
  for (const draft of ['docs/1.0-FINAL-PLAN.md', 'docs/1.0-PERSONA-SPEC.md', 'docs/1.0-IMPLEMENTATION-PLAN.md']) {
    assert.equal(files.includes(draft), false, `pack unexpectedly includes ${draft}`)
  }
  assert.equal(files.includes('test/fixtures/baseline/P04-meeting.md'), false, 'pack should exclude P04 fixture')
  assert.equal(files.includes('test/fixtures/baseline/P07-python.py'), false, 'pack should exclude P07 fixture')
  assert.equal(files.includes('test/fixtures/persona-gate/no-persona.md'), false, 'pack should exclude old gate fixture')
  assert.equal(files.includes('test/fixtures/persona-gate/persona-append.md'), false, 'pack should exclude old gate fixture')
  assert.equal(files.includes('test/fixtures/persona-gate/style-override.md'), false, 'pack should exclude old gate fixture')
  assert.equal(files.length, 70, 'pack file count must match 1.5.0 release (1.4.6 had 69; new test/reminder-turn-stability.test.mjs makes 70)')
  // 体积断言带 16 KB 容差：tar 条目的平台元数据（权限位等）让同一内容在
  // Linux CI 与本地 Windows 上相差 ~137 B，精确字节断言跨平台不稳定。
  // 本地基线为 2026-12-27 1.5.0 发版态（仅元数据：version 1.5.0、engines.dsh 放宽到 <0.5.0-0、
  // dshReleases 登记 0.4.0-rc.1~rc.5，CHANGELOG/ACCEPTANCE/README 随包，HOST-COMPAT/MAINTENANCE 文档已排除；
  // 1,968,679 / 3,180,097，文件数 70）；1.4.8 发版态为 1,966,470 / 3,173,085；
  // 1.4.7 发版态为 1,965,769 / 3,170,782；1.4.6 发版态为 1,961,215 / 3,156,290（文件数 69）；
  // 1.4.5 发版态为 1,944,114 / 3,110,272；1.4.4 开发态为 1,937,636 / 3,090,345；
  // 1.4.2 为 1,932,319 / 3,073,576；1.4.1 为 1,929,825 / 3,063,278；1.3.11 为 1,924,256 / 3,048,103；
  // CI 以 16 KB 容差校验（1.4.7 的 16,492 B 增量贴近容差上沿；1.4.8 起每次发版按发版态重钉）。
  const PINNED_SIZE = 1968679
  const PINNED_UNPACKED = 3180097
  const TOLERANCE = 16384
  assert.ok(
    Math.abs(parsed[0].size - PINNED_SIZE) <= TOLERANCE,
    `pack size ${parsed[0].size} must stay within ${TOLERANCE} B of the local baseline ${PINNED_SIZE} (ACCEPTANCE-1.0.0.md)`,
  )
  assert.ok(
    Math.abs(parsed[0].unpackedSize - PINNED_UNPACKED) <= TOLERANCE,
    `pack unpackedSize ${parsed[0].unpackedSize} must stay within ${TOLERANCE} B of the local baseline ${PINNED_UNPACKED} (ACCEPTANCE-1.0.0.md)`,
  )
  for (const name of readdirSync('.')) {
    if (/^dsh-structured-.*\.tgz$/.test(name) && !before.has(name)) rmSync(name, { force: true })
  }
})
