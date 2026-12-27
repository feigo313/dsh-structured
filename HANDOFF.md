# 交接：dsh-structured（2026-12-14 记忆同步：1.4.4 已发布——GenUI 旁挂不再吞 PersonaMode，三端齐发）

> 这是**唯一可信起点**。旧会话因上下文过大归档；本文件把项目全量口径、当前状态、待办与踩坑一次写完。新会话请先读完本文件再动手。
>
> 本次同步口径：发布态以 1.4.4 为准（GenUI 旁挂吞 persona 修复已三端发布）；HANDOFF 最后更新于 2026-12-14。
>
> **2026-12-16 23:40 置顶（优先于正文旧快照）**：1.4.7 已三端发布——GitHub main `0ee1c4ec`、annotated tag `v1.4.7`（tag object `6e58ad2f`）、Release 资产 `dsh-structured-1.4.7.tgz`（1,965,769 B / sha256 `57e095ef…`）；npm `latest=1.4.7`（shasum `1b06c654…`）；市场 PR **#23777 open**（旧 1.4.6 PR #23614 仍 open，新 PR 已注明取代）。1.4.7 内容：**回合内稳定 emoji 候选**修复每步追加「系统提示词更新」的刷屏（同回合各步逐字节同文，新回合才轮换），并按既定口径登记 `"0.3.0-rc.3": "compatible"`；回归 236/236。本机 Desktop 已热修并重启实测（新回合 5 步仅 1 条 reminder system/message），安装元数据仍 1.4.6、运行 lib 与 1.4.7 同哈希，之后经插件管理器升 1.4.7 即可。详见 `docs/MAINTENANCE-LOG.md` 末尾 1.4.7 条；正文 §3–§10 为旧快照，冲突时以本条与日志末尾为准。
> **2026-12-24 置顶（优先于下方旧快照）**：1.4.8 已三端发布（仅元数据）——GitHub main `4427eb8`、annotated tag `v1.4.8`（tag object `d9140bb`）、Release 资产 `dsh-structured-1.4.8.tgz`（1,966,470 B / sha256 `3614d461…`，sha1 `289b4826…`）；npm `latest=1.4.8`（shasum 与 Release 资产一致）；市场 PR **#25980 open**（取代 #23777）。详见 `docs/MAINTENANCE-LOG.md` 末尾 1.4.8 条。本版只补登 DSH `0.3.0-rc.4` / `0.3.0-rc.5` 兼容声明并收口版本、市场模板与文档；`engines.dsh` 仍为 `>=0.1.7-rc.2 <0.4.0-0`，未触碰 0.4 线，也未修改任何运行时代码。0.4.0-alpha.1 的阻断点与快速反应清单见 `docs/HOST-COMPAT-0.4.0.md`（该分析文档不随 npm 包发布）；等官方正式 0.4.0 发布后再按清单处理。
> **2026-12-27 置顶（优先于下方旧快照）**：**1.5.0 已三端发布**——GitHub main `46be4f7`、annotated tag `v1.5.0`（tag object `7552081bb6af61e34930b8e9712030fca85c8f0b`）、Release 资产 `dsh-structured-1.5.0.tgz`（1,968,679 B / sha256 `49856ef1…` / sha1 `9b449ea6…`，与 npm tarball 逐字节一致）；npm `latest=1.5.0`（`dist.shasum=9b449ea6b6a569f5f944f6ea5bd5c0d95cf10fed`，published 2026-12-27T13:18:11Z）；市场 PR **#27201 open / MERGEABLE**（`update-dsh-structured-1.5.0`，只改 listing tarball 一行）；CI run `52114050268`（head `46be4f7`）success。发版轮 `style-gate` 已复跑并 **PASS**（证据 `artifacts/style-gate/2026-12-27T13-11-14-080Z`，ok=true / 0 failures，treeHash 与当前代码树一致）。本版仅元数据：`package.json` 1.4.8→1.5.0；`engines.dsh` 放宽为 `>=0.1.7-rc.2 <0.5.0-0`；`dshReleases` 在 `0.3.0-rc.5` 后追加 `0.4.0-rc.1`…`0.4.0-rc.5` 五个 `compatible`（Boss 要求一次登记全系列；发版时实际可得的只有 rc.1，有官方实物并做了隔离/headless 逻辑冒烟；rc.2–rc.5 按 Boss 指令预登记、待官方发布后逐版复核实测）；peer `^3.18.0`、`engines.node >=22` 不变；市场模板指向 `v1.5.0/dsh-structured-1.5.0.tgz`；运行代码未改。本地验证：`npm test` 236/236、lint 0 errors / 21 warnings、theme-contrast 80/80 PASS、hue 12/12 PASS、`desktop-check` 30/30 PASS（本机已安装 0.4.0-rc.1、显式 rc.1、显式 rc.5）、pack 70 文件 / 1968679 B / unpacked 3180097 B；rc.1 隔离 `--dump-config` 可组出插件默认配置（stderr 0 B），静态接口核对通过；未在 0.4 真实 UI 实跑。最终结论：1.5.0 声明支持 0.4.0-rc.1~rc.5 区间及总范围 `<0.5.0-0`，已验 rc.1 隔离逻辑，UI/rc2-5 待验证。完整口径见 `docs/HOST-COMPAT-0.4.0.md` §9 与 `docs/MAINTENANCE-LOG.md` 末尾 2026-12-27 1.5.0 条。
> **2026-12-28 置顶（优先于下方旧快照）**：**1.5.1 已三端发布**——修复 PersonaMode 合同（1.2.0 起）丢失「提示词、命令、配置、JSON、SQL 等可复制成品用带语言标签的代码块按原格式输出、不交 persona 卡」规则，模型把整段提示词写进 `conclusion` 卡片的缺陷；合同、`TONE_ANCHOR` 与 `PERSONA_REMINDER_TEXT` 三处同步加入例外，渲染层未改；修复 commit `8d8f51c`。发布回执：GitHub main `2c994c56db3a7a338edd6efdc5aabebe978bf780`、annotated tag `v1.5.1`（tag object `36a0e7a50af587d53da2738012986697f70e2841`）、Release 资产 `dsh-structured-1.5.1.tgz`（1,971,106 B / sha256 `cbc5e58e…` / sha1 `506e2288…`，与 npm tarball 逐字节一致）；npm `latest=1.5.1`（published 2026-12-27T16:43:51.673Z）；市场 PR **#27269 open / MERGEABLE**（`update-dsh-structured-1.5.1`，commit `deb53306e2`，仅改 listing tarball 一行，取代 #27201）；CI run `52139088237`（head `2c994c5`）success；发版轮 `style-gate` PASS（证据 `artifacts/style-gate/2026-12-27T16-37-07-647Z`，ok=true / 0 failures，treeHash 与当前代码树一致）。回归 237/237、lint 0 errors / 21 warnings、theme-contrast 80/80、theme-hue 12/12、`desktop-check` 30/30。desktop profile 未动（未热更新/未重启）。完整口径见 `docs/MAINTENANCE-LOG.md` 末尾 2026-12-28 1.5.1 条。

---

## 1. 项目是什么

`G:\dsh-structured` —— DSH 插件 **dsh-structured**（npm 包名同名）。给 DSH 的回复加三层能力：

1. **结构化输出**：首句结论 + 表格/清单/步骤，规则注入 system prompt（`/structured on|off` 按会话开关）。
2. **人格模式（PersonaMode）**：模型只交一个 ` ```persona ` JSON 块，身份头 / 三卡（结论·建议·风险）/ 开场收尾由插件渲染；合同 + 专用尾部提醒都在 `src/index.js`。
3. **视觉皮肤**：客户端半区 `src/client.js` 给对话 markdown 加卡片/表格/代码块样式，三套主题（deepseek 蓝 / codex 绿 / anthropic 土褐）× 明暗。

宿主目标：DSH desktop（Electron）为主；desktop `0.2.2-rc.5` 于 2026-12-13 仍为已装版本（内嵌 `@deepseek-ai/dsh@0.2.2-rc.5` + cordis 4.1.0 + schemastery 3.19.0）。headless/CLI 不加载 client 半区。

---

## 2. 仓库结构

| 路径 | 作用 |
| --- | --- |
| `src/index.js` | 宿主半区：system prompt section（结构化规则 / 人格合同 / 尾部提醒 / tone 锚点）、`/structured` 命令、Config schema、状态文件 |
| `src/client.js` | 客户端半区：CSS 皮肤 + DOM 装饰（卡片/表格/代码/人格头/复制按钮）+ 插件详情页配置区 |
| `lib/` | 构建产物（`node scripts/build.mjs` 由 src 生成，**必须与 src 同步**） |
| `scripts/` | `build.mjs`、`desktop-check.mjs`、`theme-contrast.mjs`、`theme-hue-distance.mjs`、`style-gate.mjs`、`measure-prose.mjs` 等门禁脚本 |
| `test/` | node:test 套件；当前 **214 条断言**（linkedom 真实 DOM + CSS 契约 + 语料回归辅助）。`test/pack.test.mjs` 锁 pack 文件数 66 与体积基线 1,932,319 / 3,073,576（±16 KB） |
| `docs/` | `MAINTENANCE.md`（手册）、`MAINTENANCE-LOG.md`（逐轮记录，最新在文件末尾）、`RELEASE-1.3.9.md`–`RELEASE-1.3.11.md`、`RELEASE-1.3.4.md`–`RELEASE-1.3.8.md`、`I18N.md`、`ROADMAP.md`、`CARD-SYSTEM.md` 等。**1.4.x 的发布记录只在 `MAINTENANCE-LOG.md`** |
| `locale/` | 中英文案 |
| `assets/` | 截图（`screenshots.json` 索引） |
| `.tools/` | **一次性脚本，不进包**（gitignore）：apply-*.mjs、market-*.mjs、push-*.mjs、`dsh-rc1-probe/` 等 |
| `.tmp/` | 临时探针与对比产物（gitignore）：`rc1-selector-probe.mjs`、`test-fail-tail.txt`、rc1 依赖 tarball 解包等 |
| `HANDOFF.md` | 本文件（根目录，不进包） |

---

## 3. 当前状态（2026-12-13）

### 3.1 已发布：1.4.2（2026-12-09）

- **三端**：GitHub tag `v1.4.2`；Release 资产 `dsh-structured-1.4.2.tgz` **1,935,289 B** / sha256 `277a57e2…` / 下载 25（2026-12-13 现查，非 draft / 非 prerelease）；npm `dsh-structured@1.4.2` 为 `latest`（shasum `22eb33b1…`，66 文件 / unpacked 3,082,343 B）；市场 listing 已指 **v1.4.2**（PR #22075 **MERGED**，2026-12-09T16:28:40Z）。
- **Git/CI**：远端 main `f2e44ca`；CI 最新 run `48329023612`（head `f2e44ca`）**success**。本机 HEAD `9b35336`，`main...origin/main` ahead 17 / behind 5（本地多轮巡检与 rc1 文档提交、远端多 1.4.2 三提交；树等价，不 force push，**以远端 sha 为准**）。
- **市场**：`awesome-dsh-plugin` 的 PR **#22075（v1.4.2）已 MERGED**（2026-12-09T16:28:40Z），上游 listing `data/plugins/feigo313__dsh-structured.yml` 的 tarball 已核为 `v1.4.2`；#21753（v1.4.1）MERGED、#21742（v1.4.0）CLOSED。**本仓 `marketplace/data/plugins/feigo313__dsh-structured.yml` 仍写 v1.4.1（本地副本滞后，另有 CRLF/LF 差异），不是上游真实状态**。
- **桌面 profile**：2026-12-13 20:59 升级至 **1.4.3**——插件管理器台账记录 remove 1.4.2 → install 1.4.3（均 applied），依赖为 `^1.4.3`（npm registry 安装，不再是 file:tgz）。`node_modules/dsh-structured/lib/client.js` sha256 `5744C675…`、`lib/index.js` `BD92359D…`，与仓库 `lib/` 及 npm 1.4.3 tarball 逐字节一致（含 rc1 选择器修复）；应用 21:00 / 21:23 两次重启后加载。升级前旧态：file:G:/dsh-structured/dsh-structured-1.4.2.tgz、client.js `284BEEFF…` 旧选择器。
- **桌面 profile（2026-12-14 补记）**：宿主已升 **0.3.0-rc.1**。为验证 1.4.4 修复，desktop 的 `dsh-structured/lib/client.js` 热换为仓库 1.4.4 构建（sha256 `A019B52C…`；旧 1.4.3 备份 `~/.dsh/maintenance/dsh-structured-hotswap-20261214/`，含 RESTORE.txt），重启后 Boss 实机确认此前错误的卡片恢复渲染。package.json 元数据仍标 1.4.3，下次插件更新会装 1.4.4。
- **1.4.2 内容**：编号去重——内容合同声明编号由插件渲染（points 为 A/B/C、suggestions 为 1/2/3），条目正文不得自带序号；渲染端在整组或多数条目自带序号时剥掉前缀，单条 `A …` 开头不动。Emoji 语义随机——每轮尾部提醒随机 6 个候选表情，要求贴合当句情绪、同回复不同卡不复用，历史/风格/自称/署名中的表情不算先例。CHANGELOG 记 212/212（当前树 214/214）。
- **版本历史（近几版）**：1.3.9 用户风格预设 + 内心OS 可读性 + DSH 内联弹层；1.3.10 risk/suggestions 可选、去幽灵卡；1.3.11 改称呼硬锚定；1.4.0 Emoji 输出开关；1.4.1 Emoji 语义/布局/子代理禁 Emoji；1.4.2 编号去重 + 语义随机表情。
- **0.2.2-rc.5 及更早的设置卡事故**：1.3.5 裸读 `ctx.slots` 导致客户端半区整体未激活；1.3.6 修复、1.3.7 修 `child.locale` 未 inject、1.3.8 文档/断言收尾。教训已固化到 §9。

### 3.2 DSH 0.3.0-rc.1 兼容结论（2026-12-13，已修正此前两条“无需改代码”结论）

- **2026-12-14 更新**：桌面宿主已实升 **0.3.0-rc.1**（Windows 卸载注册表实查，desktop-check PASS）；1.4.4 在该宿主上实机通过——宿主半区每轮注入正常、客户端半区 rc1 真类名探针 16/16、Boss 实机确认 persona 卡恢复。
- **宿主现状**：npm `@deepseek-ai/dsh` latest 仍 `0.2.2-rc.5`（本机已装同版）；alpha `0.3.0-alpha.1`（12-11）、next `0.3.0-rc.1`（12-12）均为 0.3.0 预发布，latest 未动。
- **声明面/宿主面通过**：`engines.dsh >=0.1.7-rc.2 <0.4.0-0` 覆盖 0.3.0-rc.1，`dshReleases` 已登记 `0.3.0-rc.1: compatible`；rc1 装配门禁用 `semver.satisfies(..., { includePrerelease: true })`，判满足。`ctx.systemPrompt` / `ctx.commands` 仍是 core 服务；7 处 section 注册全部 try/catch fail-open；`/structured` 注册失败只降级命令。cordis 4.2.0 的未 inject 读服务消息与 4.1.0 逐字一致；schemastery 3.20.0 落 peer `^3.18.0` 内；`window.__ModuleLoader__.load({id,factory})`、配置页 slots/primitives、`data-streaming` / `data-chat-running` 均未变。
- **发现一处真实不兼容（客户端半区，仅 0.3.0 线触发）**：rc5 消息根 class 为 `_markdown_<hash>_<n>`，rc1 改为 CSS module 命名 `<scope>_<local>`，实测消息根为 `G5Nw3G_markdown`。插件旧选择器 `[class*="_markdown_"]`（带尾下划线）在 rc1 上**零命中**，导致 skin 与 persona 卡静默失效（不崩、注入/开关/配置页不受影响）。旁证：`[class*="_fenceSeat"]`（无尾下划线）仍能命中 rc1 的 `G5Nw3G_fenceSeat`。
- **影响窗口**：现装 0.2.2-rc.5 一切照旧；不兼容只在升级到 0.3.0 线（desktop 或 web selfhost）且未装修复版时出现。
- **修复方向（已进 1.4.3 队列）**：全部选择器由 `[class*="_markdown_"]` 改为 `[class*="_markdown"]`（rc5/rc1 同时命中），并加 `:not(svg)` 排除 rc1 图标类（如 `yX2x5q_markdown`）误命中；`closest()` 同步。可再并 `timeline-markdown` 兜底。改动在 `src/client.js` 的选择器/CSS 常量，需重建 `lib/`、补回归、跑 style-gate。

### 3.3 工作区未提交改动（rc1 选择器修复进行中，截至 2026-12-13 18:0x）

- **改动文件（3 个）**：`src/client.js`、`lib/client.js`、`test/client-visual.test.mjs`（各约 98 / 98 / 20 行变更）。内容即 §3.2 的修复：CSS 与 JS 中 `[class*="_markdown_"]` → `[class*="_markdown"]`（独立命中位置加 `:not(svg)`）；测试 mock 同步到新选择器。**已于 2026-12-13 随 1.4.3 提交并三端发布**。
- **验证**：`node scripts/build.mjs` 重建后 `lib` 与 `src` 同步；`node --test test/*.test.mjs` **214/214 通过**（约 5.1s）；`npm pack --json --ignore-scripts` 当前 **66 文件 / 1,935,336 B / unpacked 3,082,425 B / shasum `65f1bed9…`**（比 1.4.2 发布资产大 47 B，在基线 ±16 KB 内）；根目录 `dsh-structured-1.4.2.tgz` 已于 18:02 用该状态重打包（**不是**已发布的 1.4.2 资产）。
- **未做**：未提交、未改版本号/CHANGELOG、未安装到 desktop profile、未跑 style-gate、未发版。`docs/MAINTENANCE-LOG.md` 末条仍写“修复方向（待 Boss 拍板）”，工作区实现是在该日志之后发生的。
- **风险**：尚无专门针对 rc1 真实 class（`G5Nw3G_markdown`）的回归断言；`.tmp/rc1-selector-probe.mjs` 只是探针。发 1.4.3 前建议补一条 fixture/测试，并跑 style-gate。
- **纪律**：这是潜在未完成的他人工作，**不要覆盖、不要顺手提交或发布**；先向 Boss 报状态，得到明确指令再继续。

### 3.4 周期状态

- 自 2026-11-28 起处于**监控模式**：功能冻结，只做缺陷、兼容性与发布物一致性维护；攒批规矩见 `docs/MAINTENANCE.md` §12.0（同一版本号 ≥3 条 bug，或 <3 条且跨过 D+1 整日无新增，D+2 可发；纯文档/断言不计）。
- 当前 open issue **0**、repo open PR **0**（历史 6 条 issue 全 CLOSED，#3 已 MERGED）；CI 最近 run success。
- 每日巡检由 `schedule-40afefa0` 触发，记录追加在 `docs/MAINTENANCE-LOG.md` 末尾。

---

## 4. 发布流程（照做，别自创）

> **「push / 推」口径（Boss 2026-11-20 定，硬规则）**：Boss 说「push」= **三端齐发**——① GitHub（main + tag + Release + 资产）② npm publish ③ 插件市场 PR；不是只做 `git push`。缺任何一端都算没发完，必须补到三端一致再回报。

**发版链**（每一步都要 Boss 明说同意；consent token `~/.zcode/push-consent` 30 分钟有效）：

```bash
node scripts/build.mjs
npm test && node scripts/desktop-check.mjs && node scripts/theme-contrast.mjs && node scripts/theme-hue-distance.mjs
# 真浏览器 style-gate（发版必跑；1.3.8 起写进 §12.2）
$env:DSH_STRUCTURED_STYLE_GATE='1'; node scripts/style-gate.mjs --check
# 版本号 / CHANGELOG / ACCEPTANCE / pack 基线（test/pack.test.mjs 的 PINNED_*）
git tag -a vX.Y.Z -m "..." && git push origin main && git push origin vX.Y.Z
npm pack --ignore-scripts && npm publish dsh-structured-X.Y.Z.tgz --registry https://registry.npmjs.org
gh release create vX.Y.Z dsh-structured-X.Y.Z.tgz --title "..." --notes-file <notes>
node .tools/market-XXX.mjs     # fork 同步 → 改 tarball 行 → 提交 → 开 PR 到 upstream
```

**判定发布成功只认**：`https://registry.npmjs.org/dsh-structured/<ver>?ts=<rand>` 返回 200 且 `dist-tags.latest` 已更新（CDN 传播 5–20 分钟；本地 `npm view` 走 npmmirror 会骗人）。

**git 不通时兜底**：`.tools/push-head-via-api.mjs <远端sha>`（gh git-data 逐对象重建）；tag 用 `gh api git/tags` + `git/refs` 建 annotated tag；API 建出的 commit 与本地同树 commit 不保证同 hash，**以远端 sha 为准，不要 force push**。

---

## 5. 协作口径（Boss 明确要求，违反过多次）

1. **先报后做**：发现问题写清「现象 + 证据 + 判定」交给他，他说做才动代码（含纯 CSS 与测试）。只读巡检可自主。
2. **不把活派回给他**：需要审计/复跑自己起子 agent；只交结论与结果。
3. **多步交付只交当前阶段那一份**（例如先交计划，不提前把实现做掉）。
4. **链接必须可点**：用 `sidebar_open` 或 Markdown 链接，禁止裸 URL。
5. **手机端（im:weixin）纯文本短句**，不用表格/卡片、不发本地路径。
6. 回复风格按人格合同（本插件自己渲染）：结论先行、短、不叙过程、不奉承。

---

## 6. 在新会话里要立刻知道的事

- 每日巡检任务已在库并绑定 `schedule-40afefa0`，**不要再创建同名任务**。原 6 个 active 任务（Issue 追踪 / 每日插件更新 / 项目巡检 / H3 生态 / omp 巡检 / DSH 每周健康）已迁到 `session-231e379d`；其他项目的定时任务（dsh-subagent-omp 09:30、H3 生态 12:30、DSH 周检周五 22:00）各自绑定别的会话，**不要动**。
- 巡检提示词：按 `docs/MAINTENANCE.md` 走一轮；零信任（issue 三态：成立 / 部分成立 / 不成立，均附证据；PR 审查是否真能修、有无夹带、安全面、红线、来源）；只有成立/部分成立才进入复现与修复；结果追加 `docs/MAINTENANCE-LOG.md`；push 按 §4 闸门，需 consent token 时说明。
- 报三行现状：版本与线上状态 / 门禁数字 / 下一步打算（等 Boss 说开工）。

---

## 7. 待办队列

1. **1.4.4（GenUI 旁挂吞 persona 修复）**：✅ 已完成并三端发布（2026-12-14）——信封抽取排除 genui 子树、genui 分支仅在没有可渲染 persona 时生效；回归 215/215；GitHub `f00020fc` + tag `v1.4.4` + Release 资产、npm latest、市场 PR https://github.com/awesome-dsh-plugin/awesome-dsh-plugin/pull/22948。1.4.3（rc1 选择器修复）此前已三端齐发。
2. **市场副本同步**：上游 listing 已是 v1.4.2；本仓 `marketplace/...yml` 仍写 v1.4.1 且行尾与上游有差异。发布 1.4.3 时同步本地副本并开新 PR；平时以 `gh api` 读上游为准，不要据本地副本判断市场版本。
3. **rc1 实机冒烟**：✅ 2026-12-14 完成——桌面已升 0.3.0-rc.1，`fenceSeat` 仍包裹 persona 块，skin/persona 卡在真实 rc1 客户端恢复（Boss 确认），rc1 真类名探针 16/16。
4. **桌面 profile**：✅ 2026-12-13 20:59 已升级 1.4.3（npm registry 安装，含 rc1 选择器修复），应用已重启加载；剩余实机客户端冒烟归第 3 条（等 0.3.0 上 latest 或 rc1 桌面时做）。
5. **长期项**（`docs/ROADMAP.md`）：A = 用户头像落本地数据目录；C = persona 抗漂移实测。
6. **已知限制**：信封字符串截断仍会降级；没有 persona 块的回复只能靠合同/提醒压概率（1.2.1 起尾部提醒追加风格硬约束与 innerOS 必填）。
7. **发布物基线**：`test/pack.test.mjs` 锁 66 文件 / PINNED 1,932,319 / 3,073,576（±16 KB）；当前工作区重打包 66 / 1,935,336 / 3,082,425。发版前先 `npm pack --json --ignore-scripts` 对一遍，并按新版本更新 PINNED。
8. **DSML 残片**：上游网关问题，非本插件；等上游修，不在本仓动代码。
9. **打包边界**：`docs/MAINTENANCE*.md`、`docs/RELEASE-*.md`、`test/pack.test.mjs` 等按 `package.json.files` 排除；新增文档若不该随包，记得同步排除并更新 pack 断言。

---

## 8. 验证命令（缺一不可）

```bash
cd /g/dsh-structured
npm test                                   # 214/214（当前工作区；1.4.2 发布态 CHANGELOG 记 212）
node scripts/desktop-check.mjs             # 全 PASS
node scripts/theme-contrast.mjs            # 80/80
node scripts/theme-hue-distance.mjs        # 12/12
node .tools/computed-style-check.mjs       # 10 主题块 × 10 项（含 custom；headless Edge）
$env:DSH_STRUCTURED_STYLE_GATE='1'; node scripts/style-gate.mjs --check   # 真浏览器门，发版必跑
node .tools/corpus-persona.mjs             # 真实会话语料回归（近期信封全部出卡）
npm pack --json --ignore-scripts           # 当前 66 文件 / 1,935,336 B；1.4.2 发布资产 1,935,289 B
```

---

## 9. 踩坑速查（都是实测撞出来的）

- **CSS module 类名会随宿主版本变形**：0.2.2-rc.5 是 `_markdown_<hash>_<n>`，0.3.0-rc.1 是 `G5Nw3G_markdown`。选择器不要绑死尾下划线；用 `[class*="_markdown"]:not(svg)`（rc1 图标类也叫 `*_markdown`，必须排 svg），`closest()` 同步。同类风险还有 `fenceSeat` / `md-code-block` / `timeline-markdown`，升级宿主时先做产物级 A/B 再下结论。
- **单测 fake ctx 会骗人**：直调 `__test.setupConfigPage` / 普通对象 ctx 不模拟 Cordis 代理语义。发布门必须含宿主式加载（真 Cordis + 发布产物 `lib/client.js`）与真实 web/Desktop 客户端冒烟。
- **Cordis 4.1.0 / 4.2.0 未 inject 读服务即抛**：`cannot get property "<service>" without inject`。1.3.5 裸读 `ctx.slots` 让整个 client 入口未激活（全部 persona 卡片变原始代码块）；1.3.7 `child.locale` 未 inject 又让真实设置卡被 catch 吞掉。读服务要么在 `inject` 的 child 上，要么 try/catch 降级。
- `npm publish` 必须 `--registry https://registry.npmjs.org`；本机默认 npmmirror 会「假成功」。
- `git push` 到 github.com 经常 `Connection reset` / TLS 失败；用 gh git-data 兜底脚本，别 force。
- bash 双引号里的反引号会被 shell 执行（改 CHANGELOG 时踩过两次）→ 改文档写 `.mjs` 脚本，改完回读校验。
- **工作区行尾会漂**：`.gitattributes` 要求 LF，但 README / 部分 docs / test 仍可能是 CRLF。写文档统一 LF 并回读，否则 `npm pack` 体积随检出状态漂移。
- CSS 特异性：`.dss-table tbody td{background:transparent}`（0,2,2）会盖掉状态色规则（0,2,1）——加规则前算特异性。
- 表格列宽按内容测量：CJK=2 / ASCII=1，≤12 单位标 `narrow`，尾列 3 列以上且中间更长时 `capped`（≤32%）；流式半截表跳过测量；设置页预览 `CONFIG_CSS` 与会话皮肤 `CSS` 两处常量要同步。
- `:first-child` 只看元素节点：行内 `**粗体**` 变成 `strong` 后会命中标题规则，已用 `data-dss-inline` 排除。
- 流式信号是**空串属性**（`data-streaming` / `data-chat-running`），不能按 `="true"` 匹配。
- 桌面 profile 由 Electron 独占，不能用 `dsh plugin --profile desktop`；预览只能手工替换 `node_modules/dsh-structured` 或 `pnpm add`，且会被下一次 install 覆盖。宿主侧（system prompt）改动要重开 Desktop 才生效；client 侧热更。
- **OPS 文件写入保留原 mtime**：版本号改动若长度不变，`git add` 可能因 stat 命中跳过内容比对；同长改动先 `touch` 再 `git add`，用 `git diff --cached` 复核。
- **桌面端禁止要求 Boss 按 F5/刷新**；Desktop 是 Electron，重开应用即可。

---

## 10. 文档地图

| 文件 | 内容 |
| --- | --- |
| `docs/MAINTENANCE.md` | 手册：巡检流程、缺陷三态判定、发布门槛（9 节）、攒批规矩（12.0）、待发清单（12.1） |
| `docs/MAINTENANCE-LOG.md` | 逐轮记录；**最新记录在文件末尾**（顶部有 1.3.8 收尾特条，其后按时间正序）。2026-12-13 含 0.3.0-rc.1 评估、全量复扫与修正结论 |
| `docs/RELEASE-1.3.9.md` / `RELEASE-1.3.10.md` / `RELEASE-1.3.11.md` | 1.3.9–1.3.11 发布记录 |
| `docs/RELEASE-1.3.4.md`–`RELEASE-1.3.8.md` | 设置卡事故与收尾发布记录 |
| `docs/ACCEPTANCE-1.3.0.md` / `ACCEPTANCE-1.2.2.md` / `ACCEPTANCE-1.2.0.md` | 对应版本验收与 pack 数字；1.3.1+ 证据见各版 Release 与维护日志 |
| `docs/ROADMAP.md` | 长期项（头像本地化、persona 抗漂移） |
| `docs/PLAN-1.2.0-ENTRIES.md` | 侧边栏入口计划 |
| `docs/I18N.md` / `docs/CARD-SYSTEM.md` / `docs/METRICS.md` | 国际化、卡片系统、指标 |
| `CHANGELOG.md` / `README.md` / `README.zh.md` | 对外说明（英文默认 + 中文版） |
