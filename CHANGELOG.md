# Changelog

## 1.5.1 — 2026-12-28

**English**
- **Copyable deliverables bypass the persona cards again**: since 1.2.0 the PersonaMode contract replaced `BUILTIN_STYLE_TEXT`, and the old rule 6 ("可复制内容用代码块：提示词…用带语言标签的代码块包裹") was only injected in legacy mode. The contract exempted only code / diff / error / GenUI while still requiring a persona envelope for every reply, so a model wrote a whole prompt into the `conclusion` card text and the copy button of a code block was lost. The contract, the send-off self-check (`TONE_ANCHOR`) and the tail reminder now carry the same explicit exception: prompts, commands, configs, JSON, SQL and other copyable deliverables skip the persona block and go directly into a language-tagged fenced code block (e.g. `text` / `powershell`), never into `conclusion` / `explanation` / `suggestions` text slots or a quote/paragraph.
- **Renderer untouched**: replies that consist of (or include) a plain fenced code block were already preserved (1.4.6); this release only restores the prompt rule models were missing.
- **Regression**: 237/237 tests pass (new assertions in `test/structured.test.mjs` cover the contract, anchor, reminder and compiled contract); lint 0 errors / 21 warnings; theme-contrast 80/80; theme-hue 12/12; `desktop-check` 30/30; `style-gate` PASS. Packed tarball: 70 files / 0 B / unpacked 0 B.
- **Synced**: `package.json` 1.5.0 → 1.5.1; marketplace listing tarball → `v1.5.1/dsh-structured-1.5.1.tgz`; README / README.zh version lines; CHANGELOG / ACCEPTANCE / HANDOFF / docs; `test/pack.test.mjs` re-pinned to the 1.5.1 release state.

### 中文
- **可复制成品重新按原格式走带语言标签的代码块、不再进 persona 卡片**：1.2.0 的 PersonaMode 合同取代 `BUILTIN_STYLE_TEXT` 后，旧规则第 6 条「可复制内容用代码块：提示词、命令、配置、JSON、SQL…用带语言标签的代码块包裹」只在旧模式注入；合同只豁免代码 / diff / 报错 / GenUI，却仍要求「任何回复都必须是信封」「必须交块」，模型于是把整段提示词写进 `conclusion` 卡片槽位，代码块的复制按钮随之丢失。现合同、发送前自检（`TONE_ANCHOR`）与每轮尾部提醒统一写明例外：提示词、命令、配置、JSON、SQL 等可复制成品不交 persona 块，直接用带语言标签的代码块（如 `text` / `powershell`）按原格式输出，不写进 `conclusion` / `explanation` / `suggestions` 文本槽位，也不用引用块或普通段落。
- **渲染层未动**：纯代码块回复原本就按原样保留（1.4.6）；本版只把模型缺失的那条提示词规则补回。
- **回归**：`npm test` 237/237 通过（`test/structured.test.mjs` 新增断言，覆盖合同、自检、尾部提醒与编译后的合同）；lint 0 errors / 21 warnings；theme-contrast 80/80；theme-hue 12/12；`desktop-check` 30/30；`style-gate` PASS。pack：70 文件 / 1971106 B / unpacked 3187736 B。
- **同步**：`package.json` 1.5.0 → 1.5.1；市场模板 tarball → `v1.5.1/dsh-structured-1.5.1.tgz`；README / README.zh 版本行；CHANGELOG / ACCEPTANCE / HANDOFF / 文档；`test/pack.test.mjs` 按 1.5.1 发版态重钉。

## 1.5.0 — 2026-12-27

**English**
- **DSH 0.4.0 rc-series compatibility declared (metadata only)**: `engines.dsh` is widened from `>=0.1.7-rc.2 <0.4.0-0` to `>=0.1.7-rc.2 <0.5.0-0` so `dsh-app-boot` no longer skips the plugin on 0.4.0 releases; `dsh.compatibility.dshReleases` registers `0.4.0-rc.1` through `0.4.0-rc.5` as `compatible` after `0.3.0-rc.5` (older entries unchanged; no 0.4.0 final or alpha entry is added). `peerDependencies["@deepseek-ai/schemastery"]` stays `^3.18.0` (rc.1 bundles 3.21.0) and `engines.node` stays `>=22`.
- **What was actually verified**: on the 0.4.0 line only `0.4.0-rc.1` is publicly obtainable at release time (official stable/develop feeds and npm list rc.1 only; installer URLs and `npm view` for rc.2–rc.5 return 404). Against the official rc.1 desktop payload the old `engines.dsh` made the host skip the plugin; with the widened range an isolated `DSH_HOME`/profile assembles the default `dsh-structured` config with empty stderr, and the static interface checks pass (see `docs/HOST-COMPAT-0.4.0.md` §9, excluded from the npm package). `0.4.0-rc.2`–`0.4.0-rc.5` are pre-registered by the Boss's explicit instruction to cover the whole rc series in one go; they are not released yet and will be re-verified version by version once officially published. Real 0.4 UI sessions were not run, so no UI pass is claimed; no runtime code changed (`lib/`, `src/`, CSS and `cordis.patch.yml` untouched). Bottom line: 1.5.0 declares support for the 0.4.0-rc.1~rc.5 range and the overall range `<0.5.0-0`; rc.1 isolation logic is verified, UI and rc2-5 remain to be verified.
- **Synced**: `package.json` 1.4.8 → 1.5.0; marketplace listing tarball → `v1.5.0/dsh-structured-1.5.0.tgz`; README / README.zh version lines and compatibility paragraph; CHANGELOG / ACCEPTANCE / HANDOFF / docs. The engine-range assertion in `test/structured.test.mjs` follows the widened range and `test/pack.test.mjs` is re-pinned to the 1.5.0 release state.
- **Regression**: 236/236 tests pass, lint 0 errors / 21 warnings, `desktop-check` 30/30 PASS (installed rc.5, explicit `--host-version 0.4.0-rc.1`, explicit `--host-version 0.4.0-rc.5`), theme-contrast 80/80 PASS, hue 12/12 PASS, pack 70 files / 1971106 B / unpacked 3187736 B.

### 中文
- **一次性声明 DSH 0.4.0 rc 全系列兼容（仅元数据）**：`engines.dsh` 由 `>=0.1.7-rc.2 <0.4.0-0` 放宽为 `>=0.1.7-rc.2 <0.5.0-0`，`dsh-app-boot` 不再在加载前跳过 0.4.0 版本的插件；`dsh.compatibility.dshReleases` 在 `0.3.0-rc.5` 后登记 `0.4.0-rc.1`～`0.4.0-rc.5` 为 `compatible`（旧条目不删不改，不额外登记 0.4.0 正式版或 alpha）。`peerDependencies["@deepseek-ai/schemastery"]` 保持 `^3.18.0`（rc.1 内置 3.21.0 已满足），`engines.node` 保持 `>=22`。
- **实际验证口径**：0.4.0 线在发版时公开可获得的只有 `0.4.0-rc.1`（官方 stable/develop feed 与 npm 均仅 rc.1；rc.2–rc.5 的安装器 URL 与 `npm view` 均 404）。原 `engines.dsh` 在官方 rc.1 桌面安装包上被宿主跳过；放宽后在隔离 `DSH_HOME`/profile 中可组出 `dsh-structured` 默认配置且 stderr 为空，静态接口核对通过（见 `docs/HOST-COMPAT-0.4.0.md` §9，该文档不入 npm 包）。`0.4.0-rc.2`–`0.4.0-rc.5` 按 Boss 指令预登记以一次覆盖全系列，尚未发布，待官方发布后逐版复核实测。未在 0.4 真实界面实跑，不宣称 UI 已实测；无需改运行代码（`lib/`、`src/`、CSS、`cordis.patch.yml` 均未动）。结论口径：1.5.0 声明支持 0.4.0-rc.1~rc.5 区间及总范围 `<0.5.0-0`，已验 rc.1 隔离逻辑，UI/rc2-5 待验证。
- **同步**：`package.json` 1.4.8 → 1.5.0；市场模板 tarball → `v1.5.0/dsh-structured-1.5.0.tgz`；README / README.zh 版本行与兼容段、CHANGELOG / ACCEPTANCE / HANDOFF / docs 同步；`test/structured.test.mjs` 的 engines 断言随范围更新，`test/pack.test.mjs` 按 1.5.0 发版态重钉。
- **回归**：236/236 测试通过，lint 0 errors / 21 warnings，`desktop-check` 30/30 PASS（本机已安装 rc.5、显式 `--host-version 0.4.0-rc.1`、显式 `--host-version 0.4.0-rc.5`），theme-contrast 80/80 PASS，hue 12/12 PASS，pack 70 文件 / 1968679 B / unpacked 3180097 B。

## 1.4.8 — 2026-12-24

**English**
- **DSH 0.3.0-rc.5 compatibility declared**: `dsh.compatibility.dshReleases` now registers `0.3.0-rc.4` and `0.3.0-rc.5` as `compatible`. Both releases were checked against the official desktop payloads: rc.4 → rc.5 changes no API, DOM anchor, slot, or CSS variable used by this plugin, and the rc.5 host accepts the existing `engines.dsh` range. The 0.4.0 line stays outside the declared range on purpose; no 0.4 compatibility is claimed in this release.
- **No runtime code changes**: metadata only (`package.json`, README version lines, marketplace listing template, CHANGELOG/ACCEPTANCE). The 0.4.0-alpha.1 analysis lives in `docs/HOST-COMPAT-0.4.0.md` and is excluded from the npm package.
- **Regression**: 236/236 tests pass, lint 0 errors / 21 warnings, `desktop-check` 30/30 PASS on installed rc.5, pack 70 files.

### 中文
- **登记 DSH 0.3.0-rc.5 兼容**：`dsh.compatibility.dshReleases` 追加 `"0.3.0-rc.4": "compatible"` 与 `"0.3.0-rc.5": "compatible"`。两版均对照官方桌面安装包核实：rc.4 → rc.5 未改动本插件使用的 API、DOM 锚点、slot 与 CSS 变量，rc.5 宿主放行现有 `engines.dsh`；0.4.0 线仍刻意留在声明范围之外，本版不声明任何 0.4 兼容。
- **不改运行时代码**：本版仅元数据（`package.json`、README 版本行、市场模板、CHANGELOG/ACCEPTANCE）。0.4.0-alpha.1 分析存于 `docs/HOST-COMPAT-0.4.0.md`，不打进 npm 包。
- **回归**：236/236 测试通过，lint 0 errors / 21 warnings，已安装 rc.5 上 desktop-check 30/30 PASS，pack 70 文件。

## 1.4.7 — 2026-12-16

**English**
- **Per-step reminder churn fixed**: the tail reminder's emoji candidates were reshuffled on every section evaluation with `Math.random`. DSH re-evaluates section callbacks on every step and appends changed sections as system messages, so one user turn wrote dozens of full reminder updates (30 steps → 30 updates in the first turn of the reported session, 36 → 36 in the third). Candidates are now cached per user turn using the agent loop's per-turn `AbortSignal`: every step in the same turn receives byte-identical reminder text, while a new user turn rotates the candidates once. Signal-less previews reuse the session's latest candidates instead of fighting the committed text.
- **DSH 0.3.0-rc.3 compatibility listed**: `dsh.compatibility.dshReleases` registers `"0.3.0-rc.3": "compatible"` as queued after the rc.3 compatibility evaluation.
- **Regression**: 236/236 tests pass (new `test/reminder-turn-stability.test.mjs`: 2 cases), lint 0 errors / 21 warnings, built `lib/` matches `src/`, and the repaired desktop bundle was verified live: 5 steps in the new turn produced only one reminder `system/message`.

### 中文
- **修复提醒每步刷新导致的系统提示词刷屏**：尾部提醒的 emoji 候选原本每次 section 求值都用 `Math.random` 重抽。DSH 每个 step 都会重新求值 section，并把变化段整段追加为系统消息，导致一个用户回合写入几十条完整提醒更新（问题会话第 1 回合 30 步 30 条、第 3 回合 36 步 36 条）。现在按 agent loop 每回合的 `AbortSignal` 缓存候选：同一回合内所有步骤得到逐字节相同的提醒文本，新用户回合才轮换一次候选；不带 signal 的预览沿用该会话最近一份候选，不再与已提交文本冲突。
- **登记 DSH 0.3.0-rc.3 兼容**：按 rc.3 兼容评估结论，在 `dsh.compatibility.dshReleases` 追加 `"0.3.0-rc.3": "compatible"`。
- **回归**：236/236 通过（新增 `test/reminder-turn-stability.test.mjs` 2 条），lint 0 errors / 21 warnings，重建的 `lib/` 与 `src/` 同步；桌面热修实机验证：新回合 5 步只产生 1 条 reminder `system/message`。

## 1.4.6 — 2026-12-16

**English**
- **All 20 findings from the first systematic A/B adversarial audit are fixed**, each with regression tests (220 → 234). Lane A deep-read rendering logic, lane B ran adversarial/release-chain probes, and an independent arbitration pass reproduced every finding before anything was changed.
- **Envelope-adjacent code blocks are no longer deleted (high)**: ordinary fenced code blocks written before/after a persona envelope were silently wiped because the "outside content" filter excluded any node matching `.md-code-block`. The filter is now a persona-subtree whitelist; prose and real code blocks outside the envelope survive.
- **Quadratic text scanning eliminated (high)**: the literal `<persona>` tag scanner rescanned every text node per mutation (O(opens × length)); a crafted 2 MB reply froze the main thread for 26.9 s in probes, repeating every 300 ms quiet sweep. An O(n) closing-tag pre-check now skips nodes without a closing tag (2 MB → 4 ms; normal messages still 0 ms).
- **Salvage chain widened (medium)**: array-shaped truncated envelopes now balance `]`/`}` by bracket type, so points/suggestions/table salvage works again; the degraded path no longer deletes ordinary json blocks that merely contain `"version":`; leading-index stripping no longer eats semantic first characters (`"A 方案更稳","B 方案省钱"` survives); invisible-character cleanup now corrects JSON error positions before slicing; render-cache early returns re-run decoration and invalidate stale fingerprints by content hash.
- **Robustness and cleanup (low)**: bare-envelope removal keeps trailing prose in the same paragraph; innerOs length is unified to code points on both strict and lenient paths; lenient table restore no longer silently drops over-length row cells; incremental decoration is try/catch-wrapped per batch; the unreachable PERSONA_ERROR pipeline and dead helpers were removed; the dual-persona conflict copy now describes actual behavior (first block renders as the card, the rest unfold as prose).
- **Release chain hardening**: eslint is wired into CI for the first time (0 errors / 21 warnings cap — previously the config existed but no script or CI step ever ran it); the lib/src consistency test no longer self-heals drift (pretest rebuild is now followed by a compare against git HEAD, plus a dedicated CI step); `engines.dsh` dual clause merged into one equivalent range (semver cross-checked, 0 diff on host `includePrerelease` semantics); marketplace listing template synced with drift-guard assertion; `cordis.patch.yml` visual comment now matches actual behavior.
- **Regression**: 234/234 tests pass (net +14), `desktop-check` 28/28 PASS, lint 0 errors / 21 warnings, pack 69 files.

### 中文
- **首次系统性 A/B 对抗审计确认的 20 条缺陷全部修复**，每条带回归测试（220 → 234）。A 路深读渲染逻辑、B 路跑对抗/发布链路探针，仲裁逐条独立复现后才动修复。
- **信封相邻代码块不再被删（高）**：写在 persona 信封前后的普通围栏代码块，被「块外内容」过滤器按 `.md-code-block` 一律排除而静默吞掉；过滤器改为只排除 persona 子树白名单，正文与真实代码块原样保留。
- **消灭二次方文本扫描（高）**：字面量 persona 标签扫描器对每个文本节点按 opens×长度重扫，探针实测 2 MB 恶意回复冻结主线程 26.9 s，且 quiet sweep 每 300 ms 重复；现加 O(n) 闭合标签预检（2 MB → 4 ms，正常消息 0 ms 不变）。
- **抢救链放宽（中）**：数组形截断信封按括号类型补 ]/}（points / 建议 / 表格抢救可用）；降级路径不再误删仅含 `"version":` 的普通 json 块；序号剥离不再吃语义首字符（`"A 方案更稳","B 方案省钱"` 存活）；不可见字符清洗后先校正 JSON 错误位置再切片；渲染缓存早退补跑装饰、并按内容指纹失效陈旧缓存。
- **健壮性与清理（低）**：裸信封整节点删除保留同段尾随正文；innerOs 长度严格/宽松双路径统一按码点；宽松表格还原不再静默丢超长行单元格；增量装饰按批 try/catch；不可达的 PERSONA_ERROR 管道与死 helper 清除；双 persona 冲突文案改为如实描述（第一块出卡、其余按正文展开）。
- **发布链路加固**：eslint 首次接入 CI（0 errors / 21 warnings 上限——此前 config 存在但从未执行）；lib/src 一致性测试去恒真（pretest 重建后与 git HEAD 对拍 + CI 独立 step）；`engines.dsh` 双析取支合并为等价单区间（semver 对拍 0 差异）；市场 listing 模板同步并加防漂移断言；`cordis.patch.yml` visual 注释改写为现状。
- **回归**：234/234（净增 14）、`desktop-check` 28/28、lint 0 errors / 21 warnings、pack 69 文件。

## 1.4.5 — 2026-12-15

**English**
- **Broken-brace envelopes render full cards**: when the model omits one closing brace of the `conclusion` object (observed on a real session: 12 of 18 envelopes failed JSON.parse with "Expected ',' or '}' at EOF"; the points array is followed directly by `"explanation"`), the reply degraded to a bold lead paragraph plus a bare suggestions list — points, the explanation card and innerOs were silently dropped by the regex salvage path. The repair chain now balances the truncated JSON and hoists contract root fields mis-nested inside `conclusion` back to the root (only when the root key is absent, never overwriting), and re-runs the repair in the post-streaming grace callback, so delayed completions render full cards too.
- **DSH 0.3.0-rc.2 compatibility listed**: `dsh.compatibility.dshReleases` registers `"0.3.0-rc.2": "compatible"` (client contract re-verified on rc2; selectors unchanged from rc1). Ships with this release as planned.
- **Regression**: 220/220 tests pass; new `test/persona-broken-brace.test.mjs` (5 cases) pins the verbatim broken envelopes from the affected session (normal + table kinds), covering non-streaming render, streaming → grace-callback, valid envelopes untouched, and genuine truncation still rendering leniently.

### 中文
- **缺一层闭括号的信封出全卡**：模型漏写 conclusion 收尾 } 时（实测某会话 18 条信封 12 条 JSON.parse 失败，报「Expected ',' or '}' at EOF」，points 数组后直接跟 "explanation"），整条回复降级成「加粗结论行＋编号建议」，points / 讲解卡 / innerOs 被正则抢救路径静默丢弃。修复链现在会补齐括号、把误嵌进 conclusion 的合同根级字段提回根级（仅根级缺键时搬、不覆盖已有值），并在流式结束后的宽限回调里重跑该修复，延迟完成也出全卡。
- **登记 DSH 0.3.0-rc.2 兼容**：`dsh.compatibility.dshReleases` 增加 `"0.3.0-rc.2": "compatible"`（rc2 客户端契约复验与 rc1 同构、选择器无新变化），按计划随本版带出。
- **回归**：220/220；新增 `test/persona-broken-brace.test.mjs`（5 用例），夹具取自受影响会话逐字原文（normal＋table 两种），覆盖非流式渲染、流式→宽限回调、正常信封不受影响、真截断仍宽松还原。

## 1.4.4 — 2026-12-14

**English**
- **GenUI no longer suppresses PersonaMode**: when one assistant message carried both a `persona` fence and a rendered `dsh-ui` block, the GenUI guard short-circuited before envelope extraction, so the persona block stayed visible as raw JSON while the GenUI block rendered normally. Envelope extraction now ignores code blocks inside GenUI subtrees, and the GenUI branch only wins when no renderable persona envelope exists outside GenUI.
- **Preserved guard**: a persona-shaped code block that lives inside a GenUI component is still skipped, so GenUI content is never re-rendered as persona cards.
- **Regression**: 215/215 tests pass; new coverage for persona+GenUI siblings (cards render, GenUI subtree untouched) and persona nested in GenUI (still skipped).

### 中文
- **GenUI 不再吞掉 PersonaMode**：同一条助手消息里既有 persona 围栏又有已渲染的 dsh-ui 时，旧的 genui 判定会在信封抽取前直接返回，persona 块就以原始 JSON 留在代码块里。现在抽取信封时排除 GenUI 子树内的代码块，且只有在 GenUI 之外没有可渲染 persona 时才走 genui 分支。
- **保留原守卫**：写在 GenUI 组件内部的 persona 形状代码块仍然跳过，GenUI 内容不会被误渲染成卡片。
- **回归**：215/215 通过；新增用例覆盖 persona+GenUI 旁挂（出卡且 GenUI 子树不动）与 persona 嵌在 GenUI 内（仍跳过）。

## 1.4.3 — 2026-12-13

**English**
- **DSH 0.3.0-rc.1 compatibility (client half)**: host renamed markdown container classes from `_markdown_<hash>_<n>` to `<scope>_<local>` (e.g. `G5Nw3G_markdown`), so all 62 `[class*="_markdown_"]` selectors silently missed and the visual skin + persona cards went dark on the 0.3.0 line (fail-open: no crash, injection/toggle/config page unaffected).
- **Fix**: every selector is now `[class*="_markdown"]`, which matches both the rc5 tail-underscore form and the rc1 scope-first form; the 12 standalone selector positions carry `:not(svg)` to exclude rc1's FileTypeIcon class `yX2x5q_markdown`; descendant selectors (`p`, `h2`, `table`, `.md-code-block`, …) need no guard since SVG has no such descendants. `closest()` calls updated the same way.
- **Verbatim**: `[class*="_fenceSeat"]` still matches rc1 (`G5Nw3G_fenceSeat`); the `.md-code-block` literal fallback in the code-block selector keeps working on rc1, so `[class*="_codeBlock"]` was left unchanged.
- **Regression**: 214/214 tests pass; `test/client-visual.test.mjs` fake-root fixtures aligned to the new selector; linkedom dual-form probe verified rc5 `(._markdown_abc123_1)` and rc1 `(G5Nw3G_markdown)` both match, SVG excluded.

### 中文
- **DSH 0.3.0-rc.1 兼容（客户端半区）**：宿主把 Markdown 容器类名从 `_markdown_<hash>_<n>` 改成 `<scope>_<local>`（实测 `G5Nw3G_markdown`），插件 62 处 `[class*="_markdown_"]` 在 0.3.0 线全部扑空，皮肤与人格卡静默失效（不崩，注入/开关/配置页不受影响）。
- **修复**：选择器统一放宽为 `[class*="_markdown"]`，rc5 尾下划线形态与 rc1 前缀形态同时命中；12 处独立命中位置加 `:not(svg)` 排除 rc1 文件图标类 `yX2x5q_markdown`；后代选择器（p / h2 / table / .md-code-block 等）无需守卫；`closest()` 同步改写。
- **保守项**：`[class*="_fenceSeat"]` 在 rc1 仍命中（`G5Nw3G_fenceSeat`）；代码块选择器的 `.md-code-block` 字面量兜底在 rc1 有效，`[class*="_codeBlock"]` 保持原样。
- **回归**：214/214 通过；`test/client-visual.test.mjs` mock 与新选择器对齐；linkedom 双形态探针验证 rc5 与 rc1 容器均命中、SVG 被排除。

## 1.4.2 — 2026-12-09

**English**
- **No duplicated numbering**: the content contract now states that the plugin renders A/B/C for `points` and 1/2/3 for `suggestions`, so item text must not carry its own index prefix. The citation rule was split into its own line so models stop reading it as "label every item".
- **Renderer defense**: when every item, or at least two and a majority, starts with its own expected marker, that marker is stripped before rendering; a lone `A …` opening is left untouched.
- **Semantic emoji randomness**: each turn the tail reminder gets a freshly shuffled 6-emoji candidate pool; emoji must match the sentence's emotion / state, different cards in one reply must not reuse one, and emoji from history, style text, self-name or signature are explicitly not precedents. The built-in tsundere style no longer hard-codes 🐳💗.
- **Regression**: 212/212 tests pass; new `test/persona-index-dup.test.mjs` with 10 cases.

### 中文
- **编号不再重复**：内容合同明确「编号由插件渲染」——`points` 渲染 A/B/C、`suggestions` 渲染 1/2/3，条目正文不得自带序号前缀；引用规则单独成条，模型不再把它读成「每条都加前缀」。
- **渲染端兜底**：整组条目（或至少两条且占多数）都带自己的序号时，渲染前剥掉该标记；单条以「A 」开头的正常文本不动。
- **Emoji 语义随机**：每轮尾部提醒随机抽 6 个候选表情；表情必须贴合当句情绪 / 状态，同一回复内不同卡不得复用，历史消息 / 风格原文 / 自称 / 署名里的表情一律不算先例；内置傲娇风格不再写死 🐳💗。
- **回归**：212/212 通过；新增 `test/persona-index-dup.test.mjs` 共 10 条用例。

## 1.4.1 — 2026-12-08

- **Layout**: the 昵称 / 自称 inputs fill the row; the Emoji control is a full-width row with title, benefit description, switch, and a full-width note box, instead of the cramped third column.
- **Emoji semantics**: switch on forces at least one emoji and requires one in innerOS; every present card (conclusion / suggestions / risk / explanation) and innerOS must carry 1; table cells / code / commands / paths / logs / diffs stay 0; full Unicode, no whitelist; switch off forbids emoji everywhere, including innerOS.
- **Subagents**: a separate subagent-only section forbids emoji in worker reports.
- 202/202 tests; desktop-check / theme gates pass.

### 中文
- **布局**：昵称 / 自称两列等宽填满；Emoji 改成独立整行（标题 + 描述 + 开关），备注做成整行小卡，不再挤在窄列里。
- **语义**：开 = 每张出现的卡（结论 / 建议 / 风险 / 讲解）与 innerOS 各带 1 个；表格 / 代码 / 命令 / 路径 / 日志 / diff 永远 0；全量 Unicode，不设白名单；关=全禁（含 innerOS）。
- **子代理**：新增子代理专用 no-emoji section，worker 报告一律不用。
- 202/202 测试通过；desktop-check / theme 门禁通过。

## 1.4.0 — 2026-12-08

**English**

- **Emoji output switch on the persona page**: the 昵称 / 自称 inputs are narrowed to 180px and a new “Emoji output” switch sits to their right (default on, saved globally, applies to new messages). The “Speaking style” field is a plain textarea again — the old emoji insert button and picker panel are gone.
- **Emoji rules**: when on, the per-turn persona tail reminder allows emoji only in chat text (`short` / `normal` / `table` conclusion, points, suggestions, risk, explanation, innerOS); `table.rows` cells, fenced or inline code, commands, paths, logs, and diffs never use emoji. Switch on forces at least one emoji and requires one in innerOS; each other card carries at most 1 (0 allowed); table cells / code / commands / paths / logs / diffs stay 0; the model chooses which / where; switch off forbids emoji everywhere, including innerOS; subagents get a separate no-emoji section. Lead sessions only — persona is not injected into subagents. Turning the switch off appends a no-emoji rule after the style line so examples cannot leak either.
- **Config**: new `personaEmojiEnabled` (boolean, default `true`); the identity block reads it, saves it with the rest of the persona form, increments `personaRevision`, and only root sessions get the rule.
- **Regression**: 201/201 tests pass (new UI switch test, config default/off assertions, prompt on/off assertions); `lib/` rebuilt from `src/`.

**中文**

- **人格页新增 Emoji 表情输出开关**：昵称 / 自称输入收窄到 180px，右侧新增「Emoji 表情输出」开关（默认开启，全局保存，只影响新消息）；「说话方式」恢复为纯文本框，旧的「插入表情」按钮与面板已移除。
- **Emoji 规则**：开启时只允许出现在聊天正文（`short` / `normal` / `table` 的结论、要点、建议、风险、讲解、innerOS）；`table.rows` 单元格、代码块、行内代码、命令、路径、日志、diff 一律不用。开关开启时强制至少 1 个 emoji 且 innerOS 必带，其他卡片每张最多 1 个（可 0），表格 / 代码 / 命令 / 路径 / 日志 / diff 永远 0；用哪个 / 放在哪由模型根据回复内容决定；关闭则全禁（含 innerOS）；子代理另有 no-emoji section；只有主 agent（lead）可用，子代理不注入人格。关闭时在风格行之后追加禁用规则，风格示例里的表情同样视为禁用。
- **配置**：新增 `personaEmojiEnabled`（布尔，默认 `true`）；身份区读写、随人格表单保存并递增 `personaRevision`，只有根会话会拿到规则。
- **回归**：201/201 测试通过（新增开关 UI 测试、配置默认 / 关闭断言、提示词开启 / 关闭断言）；`lib/` 由 `src/` 重建。

## 1.3.11 — 2026-12-05

**English**

- **Renaming now sticks in existing conversations**: editing 【对用户称呼】/【自称】 on the persona page hot-updates the system prompt immediately (verified in session `231e379d` at 2026-12-05T07:23Z), yet replies kept using the old self-name. The cause is the conversation history itself — the old name fills every earlier turn and reinforces itself — not a stale config. The per-turn tail reminder (`personaTailReminder`, `src/index.js:277`) now opens with a hard anchor built from the current tone: 「本轮自称一律用「<selfName>」，对用户称呼一律用「<userName>」；历史消息里出现过的旧自称/旧称呼一律作废，不得沿用。」 It is the first bullet under 【本轮风格（硬提醒）】, the last section of the system prompt; the conversation history and the current user message still follow it.
- **Defaults when unset**: an empty / missing `selfName` renders 「（未设置）」 and an empty / missing `userName` renders 「Boss」, matching `compilePersona` (`src/index.js:329-334`). Both names pass through `sanitizeToneText`, so embedded newlines are flattened to single spaces and cannot split the reminder into fake bullets. Non-string values do not reach these fallbacks: `parsePersona` rejects them and the whole persona section is not injected.
- **The identity header now prints the same defaults as the anchor**: `compilePersona` passed `doc.userName` / `doc.selfName` straight into `sanitizeToneText`, so an omitted field rendered the literal string `undefined` in the identity header while the new anchor fell back to 「（未设置）」/「Boss」 — two different defaults in one prompt. Both now use the same `typeof === 'string'` check plus trim (`src/index.js:328-334`): missing fields fall back, pure whitespace trims to the same fallback, while empty strings already fell back through the `||` guard in 1.3.10 and are unchanged. The header and anchor values match character for character. Non-string values are rejected by `parsePersona`, so the whole persona section is not injected.
- **Injection boundary unchanged**: the anchor is appended only when the plugin, persona and this session are all on and the context is a root session (`personaTailReminderNow`, `src/index.js:883-893`); persona off / invalid tone / subagent / session off still append nothing.
- **History is never rewritten**: no renderer, identity-header or message-text change; old replies stay byte-identical. The reminder only tells the model which names are current for this turn.
- **Regression**: two new tests in `test/structured.test.mjs` (named anchor with current names / defaults when unset / newline flattening / empty style / persona off; and missing-or-empty `userName` / `selfName` keeping the identity header and the anchor on identical defaults without `undefined`) — **200/200 tests pass**. `lib/` is rebuilt from `src/`.

**中文**

- **改称呼在老会话里直接生效**：在人格页改【对用户称呼】/【自称】，系统提示已经即时热更新（session `231e379d`，2026-12-05T07:23Z 实测），但模型后续回复仍沿用旧自称。原因是对话历史本身——旧称号在之前每一轮里反复出现、自我强化——而不是配置没同步。每轮尾部提醒（`personaTailReminder`，`src/index.js:277`）现在第一条就是按本轮 tone 生成的硬锚定：「本轮自称一律用「<selfName>」，对用户称呼一律用「<userName>」；历史消息里出现过的旧自称/旧称呼一律作废，不得沿用。」它位于【本轮风格（硬提醒）】标题之后的第一条，也是 system prompt 的最后一段；对话历史与当前 user 消息仍排在其后。
- **未设置时的默认值**：`selfName` 空 / 缺失渲染「（未设置）」，`userName` 空 / 缺失渲染「Boss」，与 `compilePersona`（`src/index.js:329-334`）一致。两个名字都过 `sanitizeToneText`：内嵌换行被压成单个空格，无法把提醒拆成伪造的多条；非字符串值不会走到这些回退：由 `parsePersona` 拒绝，整段 persona 不注入。
- **身份头与锚点改为同一套默认值**：`compilePersona` 原先把 `doc.userName` / `doc.selfName` 直接塞进 `sanitizeToneText`，缺字段时身份头会打印字面量 `undefined`，而新锚点回退「（未设置）」/「Boss」——同一轮 prompt 里两套默认值。现在两处共用 `typeof === 'string'` 判断 + trim（`src/index.js:328-334`）：缺字段回退、纯空白 trim 后回退；空串 1.3.10 已靠 `||` 回退、行为不变。身份头与锚点逐字一致；非字符串由 `parsePersona` 拒绝，整段 persona 不注入。
- **注入边界不变**：只有插件 / 人格 / 本会话都开启且上下文是根会话时才追加（`personaTailReminderNow`，`src/index.js:883-893`）；人格关闭 / tone 非法 / 子代理 / 本会话关闭一律不追加。
- **不改写历史**：不碰渲染层、身份头与消息文本，旧回复保持原样；提醒只声明本轮哪些称呼有效。
- **回归**：`test/structured.test.mjs` 新增 2 条测试（带当前姓名的锚定文案 / 未设置默认值 / 换行压平 / 空风格 / 人格关闭；缺省或空串 `userName`/`selfName` 时身份头与锚点默认值逐字一致、不出现 `undefined`），**200/200 通过**；`lib/` 由 `src/` 重建。

## 1.3.10 — 2026-12-05

**English**

- **No more ghost cards when `suggestions` / `risk` are missing**: the degrade path (`buildLenientPersona`) used to synthesize 「（本条回复未给出建议）」 and 「（本条回复未给出风险说明）」. It now passes the parsed values through, and the renderer — which already skips empty suggestions / risk — simply shows fewer cards. The matching placeholder-substitution branch in `renderPersonaError` is gone.
- **`risk` is optional**: the content contract (`src/index.js:156`) and the per-turn tail reminder (`src/index.js:253`) now say 「有风险才写，没有就省略或写空串」. The strict validator treats a missing `risk` as an empty string (`src/client.js:2433-2436`), so a complete envelope without risk renders without a risk card and without degrading.
- **`suggestions` accepts 0-5**: `[]` is a valid `normal` / `table` envelope and renders no suggestion card (`src/client.js:2433-2436`). A missing `suggestions` key still takes the fail-open degrade path (unchanged); that path now renders fewer cards instead of a fake one. The truncation-repair path keeps its lenient handling so a short envelope still renders.
- **A missing block is no longer described as a legal exit**: `src/index.js:166` now says 「必须交块：缺块不是合法结果，只是渲染兜底」, and the tone anchor's 「缺块走 legacy，缺块不报错」 exemption is removed (`src/index.js:130`). Rendering stays fail-open — a missing envelope still degrades to plain layout, never an error card.
- **No visual, persona-switch or config-schema change**; prompt text, optional-field validation and the degrade path only. `lib/` is rebuilt from `src/`.
- **Regression**: 8 new real-`__test.decorate` tests (missing risk / missing suggestions / `[]` / `""` / both missing / full envelope / table missing suggestions / truncated envelope) in `test/persona-optional-fields.test.mjs`; **198/198 tests pass**. The new test ships in the tarball, so `npm pack` is now **65 files** (was 64).

**中文**

- **缺 `suggestions` / `risk` 不再补幽灵卡**：降级路径（`buildLenientPersona`）原先会合成「（本条回复未给出建议）」/「（本条回复未给出风险说明）」；现在直接透传解析结果，渲染器本来就跳过空的建议 / 风险，因此只少一张卡。`renderPersonaError` 里配套的占位符替换分支一并删除。
- **`risk` 改为可选**：内容合同（`src/index.js:156`）与每轮尾部提醒（`src/index.js:253`）改成「有风险才写，没有就省略或写空串」。严格校验把缺 `risk` 当作空串（`src/client.js:2433-2436`），完整信封不写风险也照常出卡、不再降级。
- **`suggestions` 允许 0-5 条**：`[]` 是合法的 `normal` / `table` 信封，只少建议卡（`src/client.js:2433-2436`）。缺 `suggestions` 键仍走原来的 fail-open 降级路径（行为未改），但该路径现在同样只少卡、不补假卡；截断补括号路径保留宽松处理，短信封照样出卡。
- **缺块不再被描述成合法出口**：`src/index.js:166` 改为「必须交块：缺块不是合法结果，只是渲染兜底」，语气锚点里的「缺块走 legacy，缺块不报错」豁免删除（`src/index.js:130`）。渲染仍是 fail-open：没有信封就退普通排版，绝不改成错误卡。
- **不改视觉、人格开关语义与配置 schema**；只动提示词、可选字段校验与降级路径。`lib/` 由 `src/` 重建。
- **回归**：`test/persona-optional-fields.test.mjs` 新增 8 条真实 `__test.decorate` 测试（缺 risk / 缺 suggestions / `[]` / `""` / 两者都缺 / 完整信封 / table 缺 suggestions / 截断信封），**198/198 通过**。新测试文件随包，`npm pack` 由 64 文件变为 **65 文件**。

## 1.3.9 — 2026-12-03

**English**

- **Users can save their own speaking-style presets**: hand-written "Speaking style" text can now be saved as a named preset, switched back with one click, and deleted. Presets live in a **new config field `personaPresets`** (a compact JSON array `[{id,label,style,os}]`, empty string by default) instead of inside the `tone@1` JSON — that schema's whitelist is exactly seven fields, so putting a preset id there would have been rejected as `unknown field`. `src/index.js` adds the field next to the other persona config; **an empty default means old profiles upgrade with no migration and no error**.
- **Save entry at the end of the preset chip row**: 「＋ 保存为预设」 opens a light naming input (default label = first 12 characters of the style) and writes through the **same path as Save** — atomic `mutateFields` batch, `personaRevision` +1, read-back verification, reverse-order rollback on older hosts. It refuses an empty style, a style identical to any built-in or saved preset, and a 21st preset (limit 20, one style ≤1200 characters as in the textarea). Nothing is kept only in local state or localStorage.
- **User presets render as chips after the built-in ten**, distinguished by a **dashed border** (no new colour token); clicking one fills the style textarea and highlights it. Each user chip carries a small × with a second-step confirm; the built-in ten can never be deleted or renamed.
- **`findStylePreset` now resolves user presets too** (built-ins first, then user presets by exact style), returning `kind:'user'` — so after a reload the right chip is highlighted instead of falling back to 「自定义」.
- **Two real bugs fixed**: (a) a custom style no longer borrows `STYLE_PRESETS[0]` (the tsundere preset) for the Inner OS preview or the sample line — it now shows 「跟随当前自定义风格」, so users never see another persona's OS text; (b) clicking any chip while the textarea is dirty and differs from that chip's style now asks for confirmation through the existing `confirmDirty` gate instead of silently overwriting hand-written text.
- **Make the inner-OS line actually legible**: after 1.3.3 raised the 💭 tail (`.dss-persona-suffix`) to ≈13px in `--dss-ink-2` (`#475467` light / `#B7BDC9` dark, 7.7–8.0:1), it still read as too small and too faint in daily use. It now renders at **13px** (absolute font size, identical to the original 13px design size and no longer scaled down by the host code font size; readability is carried by the deepest body colour **`--dss-ink`** and the dotted separator above, not by a larger font) in **`--dss-ink`** — the deepest body token: `#101828` on `#FFFFFF` (17.75:1) in the light theme and `#E6E9EF` on `#242629` (12.47:1) in the dark theme, both well above AAA 7:1; the `dsh` neutral theme lands at `#171717`/`#FFFFFF` 17.93:1 and `#EDEDED`/`#1F1F1F` 14.08:1. Line height stays 1.6. The line is also **bolded** (`font-weight: 600`) at Boss's request.
- **Form, not weight**: the existing 1px dotted `--dss-line-strong` rule above the line is kept as the separating cue. No italic (the line is mostly CJK, where synthetic oblique hurts legibility — the opposite of the request), no background block, no opacity (that would make it fainter again), so the card above it keeps the visual weight.
- **Both stylesheets, one value**: the settings-page preview (`CONFIG_CSS`) and the live chat stylesheet (`CSS`) carry the identical rule; `lib/client.js` is rebuilt from `src/client.js` via `node scripts/build.mjs`.
- **Regression**: **186/186 tests pass** — 8 new preset tests (save / refusal / 20-limit / refill-and-highlight / delete / batch write / the two bug fixes), the built-in-chip assertion rewritten to count only built-in chips while still asserting the old-config total stays 10, and the inner-OS typography tests below. The static gate now requires **every** `.dss-scope .dss-persona-suffix` block (preview + live) to use `--dss-ink` + `font:13px/1.6 var(--dss-mono)` + `font-weight:600` (absolute size, identical to the original 13px design size and no longer scaled down by the host code font size; bolded per Boss's request) and rejects any `--dss-ink-2` / `--dss-ink-3` variant; the manual `scripts/style-gate.mjs` expectation moves `14px` → `13px` and still passes. The pack size baseline moves with the new code. No change to the tone@1 whitelist, the persona content contract, the innerOs 30-character limit, or the `index.js` prompt rules.
- **Native confirm dialogs replaced with DSH-style in-page modals**: every `window.confirm()` in the plugin (discard-unsaved-changes gate on the persona page, delete-preset double confirm, the dirty-chip overwrite confirm) now opens an in-page modal rendered with the plugin's own scoped classes (`.dss-modal-overlay` / `.dss-modal-card` / `.dss-modal-title` / `.dss-modal-body` / `.dss-modal-actions`), styled exclusively with `--dss-*` tokens (paper / line-strong / ink / blue / red) so light and dark themes adapt automatically — no Win32 native dialog, no dependence on host-internal DOM. The promise helper resolves `true` on OK / Enter, `false` on Cancel / Escape / clicking the scrim; focus is trapped inside the card and restored on close. Hosts without a DOM or a `.dss-scope` fall back to the previous `window.confirm` semantics, so headless tests keep working. `locale/en.json` + `locale/zh.json` gain a `modal` section (title / OK / Cancel). Regression grew to **190/190 tests** (native-dialog source grep, OK / Cancel / Escape / scrim / Enter / focus-trap behaviors, CSS-token assertion); the pack size baseline moves again for the modal code.

**中文**

- **用户可以自建并保存说话风格预设**：手写的「说话方式」文本现在能存成一条有名字的预设，一键切回，也能删掉。预设放在**新配置字段 `personaPresets`**（紧凑 JSON 数组 `[{id,label,style,os}]`，默认空串）里，**不塞进 `tone@1` JSON**——那个 schema 的白名单恰好 7 个字段，塞 preset id 会被判「未知字段」拒绝保存。`src/index.js` 在其余 persona 字段旁新增该字段；**默认空串意味着老配置升级不迁移、不报错**。
- **保存入口在风格预设 chips 行尾**：「＋ 保存为预设」弹出轻量命名输入（默认名取说话方式前 12 字），写入走**与「保存」完全相同的路径**——`mutateFields` 原子批量写、`personaRevision` +1、写后读回校验，旧宿主回退逐字段写 + 逆序回滚。说话方式为空、与任一内置/已有预设完全相同、或已是第 21 条（上限 20，单条 ≤1200 字与 textarea 一致）都会被拒绝。**不只在本地 state 里加一条，也不存 localStorage**。
- **用户预设 chips 排在内置 10 条之后**，用**虚线边框**区分（不引入新颜色），点击即回填说话方式并高亮。每条用户 chip 带一个小 ×，删除要二次确认；内置 10 条不可删、不可改名。
- **`findStylePreset` 扩展为也认用户预设**（先内置、再按 style 全等查用户预设），命中返回 `kind:'user'`——刷新后能自动高亮正确的 chip，不再回落「自定义」。
- **修掉两个真 bug**：(a) 自定义风格不再拿 `STYLE_PRESETS[0]`（傲娇）的文案充当内心OS 预览与示例，改为显示「跟随当前自定义风格」，用户不会看到别人人设的 OS；(b) 说话方式有未保存修改且与该 chip 不同时，点任何 chip 先走既有 `confirmDirty` 确认，不再静默覆盖手写内容。
- **让内心OS 那行真正看得清**：1.3.3 已把 💭 尾缀（`.dss-persona-suffix`）提到约 13px / `--dss-ink-2`（浅色 `#475467`、深色 `#B7BDC9`，7.7–8.0:1），但实际使用中仍然偏小偏淡。现在字号 **13px**（绝对字号，与原 13px 理论字号一致、不再随宿主代码字号缩水），可读性由最深正文色 **`--dss-ink`** 与上方虚线分隔线承担，不再靠加大字号 **`--dss-ink`**：浅色 `#101828` 对 `#FFFFFF` 17.75:1，深色 `#E6E9EF` 对 `#242629` 12.47:1，两档都远超 AAA 7:1；`dsh` 中性主题为 `#171717`/`#FFFFFF` 17.93:1、`#EDEDED`/`#1F1F1F` 14.08:1。行高维持 1.6。并按 Boss 要求**加粗**（`font-weight: 600`）。
- **只加形态不加重量**：保留上方 1px dotted `--dss-line-strong` 分隔线作为区分线索；不加斜体（这行以中文为主，合成斜体会削弱可读性，与诉求相反）、不加背景块、不用 opacity（那只会更淡），上方的卡片仍然是视觉主体。
- **两份样式同一取值**：设置页预览（`CONFIG_CSS`）与真实聊天（`CSS`）规则完全一致；`lib/client.js` 由 `node scripts/build.mjs` 从 `src/client.js` 重建。
- **回归**：**186/186 通过**——新增 8 条预设测试（保存 / 拒绝 / 上限 / 回填高亮 / 删除 / 批量写 / 两个 bug 修复）、内置 chip 断言改为只数内置 chip 且保留「空 personaPresets 时 chip 总数仍为 10」这条旧配置意图，再加上下面的内心OS 字号测试。静态门禁要求**每一份** `.dss-scope .dss-persona-suffix` 规则（预览 + 活样式）都用 `--dss-ink` + `font:13px/1.6 var(--dss-mono)` + `font-weight:600`（绝对字号，与原 13px 理论字号一致、不再随宿主代码字号缩水；并按 Boss 要求加粗），并拒绝任何 `--dss-ink-2` / `--dss-ink-3` 变体；手动 `scripts/style-gate.mjs` 的期望值 `14px` → `13px`，仍 PASS。pack 体积基线随新代码更新。tone@1 白名单、persona 内容合同、innerOs 30 字限制、`index.js` 提示词规则均未改动。
- **原生确认框全部换成 DSH 风格内联弹层**：插件里的每一处 `window.confirm()`（人格页丢弃未保存修改、删除预设二次确认、dirty 状态点 chip 的覆盖确认）现在弹出插件自绘的内联弹层，样式类完全自有（`.dss-modal-overlay` / `.dss-modal-card` / `.dss-modal-title` / `.dss-modal-body` / `.dss-modal-actions`），只用 `--dss-*` 令牌（paper / line-strong / ink / blue / red），深浅色自动适配——不再出现 Windows 原生弹框，也不依赖宿主内部 DOM。Promise 化 helper：确定 / Enter 返回 `true`，取消 / Escape / 点遮罩返回 `false`；焦点圈定在卡片内、关闭后还原。无 DOM 或无 `.dss-scope` 的宿主退回原 `window.confirm` 语义，无头测试不受影响。`locale/en.json` + `locale/zh.json` 新增 `modal` 段（标题 / 确定 / 取消）。回归增至 **190/190**（原生弹窗源码 grep、确定 / 取消 / Escape / 遮罩 / Enter / 焦点圈定行为、CSS 令牌断言）；pack 体积基线随弹层代码再次更新。

## 1.3.8 — 2026-11-28

**English**

- **Fix the stale version line inside the published `1.3.7` package**: the npm tarball packed on 2026-11-27 21:23 (+08) still had `README.md:329` / `README.zh.md:329` saying "currently ships **1.3.4**", because that correction landed in the follow-up docs commit `c66d821` (21:49, after the pack). Nothing else drifted: the other 62 packed files were byte-identical to the repository. 1.3.8 repacks the corrected READMEs so the tarball's version line and `package.json` agree.
- **Sync the manual style gate with 1.3.3's typography**: `scripts/style-gate.mjs:266` still expected `persona.suffixSize = '12px'`, while 1.3.3 (`432d801`) had already raised `.dss-persona-suffix` to `calc(var(--dss-code-size) * 13 / 12.5)` (13 px at the default 12.5) and the static gate in `test/style-browser.test.mjs:34` locked 13/12.5. The real-browser gate now expects `13px`, and `style-gate` is written into the release order (§12.2 of `docs/MAINTENANCE.md`) instead of relying on someone remembering to run it.
- **No runtime change**: `src/` and `lib/` are untouched relative to 1.3.7; plugin behaviour, prompt contract, config schema and rendering are identical. Both changes above are documentation and gate-assertion fixes; they were already on `main` as `3cc0780` and `259a3a2` after 1.3.7 shipped, and 1.3.8 is the vehicle that carries them to npm, the GitHub Release and the market listing.

**中文**

- **修已发布 `1.3.7` 包内的版本行滞后**：2026-11-27 21:23 (+08) 打出的 npm tarball 里 `README.md:329` / `README.zh.md:329` 仍写「currently ships **1.3.4**」，因为那处修正在此后的文档提交 `c66d821`（21:49，打包之后）才落盘。其余无漂移：随包另外 62 个文件与仓库逐字节相同。1.3.8 重新打包，让包内版本行与 `package.json` 一致。
- **让手动 style 门跟上 1.3.3 的字号**：`scripts/style-gate.mjs:266` 仍期望 `persona.suffixSize = '12px'`，而 1.3.3（`432d801`）早已把 `.dss-persona-suffix` 改成 `calc(var(--dss-code-size) * 13 / 12.5)`（默认 12.5 → 13px），静态门 `test/style-browser.test.mjs:34` 也锁了 13/12.5。真浏览器门现在期望 `13px`，并把 `style-gate` 写进发版顺序（`docs/MAINTENANCE.md` §12.2），不再靠人记得手动跑。
- **无运行时变更**：相对 1.3.7 未改 `src/` 与 `lib/`；插件行为、prompt 合同、配置 schema 与渲染完全一致。上面两条分别是文档与门禁断言修复，1.3.7 发布后已在 `main` 上（`3cc0780` / `259a3a2`），1.3.8 是把它们带到 npm、GitHub Release 与市场条目的载体。

## 1.3.7 — 2026-11-27

**English**

- **Fix the plugin-detail settings card never replacing the 1.3.6 placeholder on a real host**: `setupConfigPage` opened with `if (child?.locale && …)`, but `locale` is not in the dependency list of the `ctx.inject(['configForms','slots'], …)` callback. Cordis 4.1.0's service proxy throws `cannot get property "locale" without inject`; the callback's catch swallowed the throw, so `registerConfigCard()` never ran and the detail page stayed on 「配置正在加载…」 while the placeholder and the visual layer were healthy. The probe is now wrapped in try/catch (language still follows `ctx.inject(['locale'])` or document/navigator), so the real card registers and takes over the placeholder.
- **No silent degradation**: every remaining gate (`require`, `configForms`, `slots`, `form.set`, React / UI primitives) records a named reason, logs a `console.warn`, and rewrites the placeholder to `配置不可用：<reason>`; `[dsh-structured][config-diag]` info lines trace `configForms.inject.fired`, `gate.locale` and `card.registered`. A card whose host form is not ready now shows the concrete config status instead of a generic sentence.
- **Regression**: 4 new host-style tests — strict Proxies that throw on `child.locale`, apply-path card registration, degradation reason + placeholder text, and the form-status detail. 176/176 tests pass.
- **Real-host verification** (ego lite → `http://127.0.0.1:56646`, no Desktop restart): the card renders (`[data-dsh-structured-config]`), the placeholder is gone, all five sections (appearance / behavior / persona / depth / preview) render, and toggling 子代理注入 writes `false → true → false` back with a 已保存 status. Screenshot: `.tmp/ego-137/1.3.7-detail-ready.png`.

**中文**

- **修真实宿主里插件详情页设置卡永远不接管占位（1.3.6 遗留）**：`setupConfigPage` 一进来就读 `if (child?.locale && …)`，但 `locale` 不在 `ctx.inject(['configForms','slots'], …)` 回调的依赖清单里。Cordis 4.1.0 的服务代理直接抛 `cannot get property "locale" without inject`，异常被回调的 catch 吞掉，`registerConfigCard()` 从未执行，详情页停在「配置正在加载…」——而占位与视觉层本身都是好的。现在 locale 探测用 try/catch 包住（语言仍由 `ctx.inject(['locale'])` 或 document/navigator 决定），真实卡片得以注册并接管占位。
- **不再静默降级**：剩下每道门（`require`、`configForms`、`slots`、`form.set`、React / UI primitives）都会记录具名原因、打 `console.warn`，并把占位文案改写为 `配置不可用：<原因>`；`[dsh-structured][config-diag]` 诊断行覆盖 `configForms.inject.fired`、`gate.locale`、`card.registered`。宿主表单未 ready 时，卡片显示具体配置状态，不再只有一句泛化文案。
- **回归**：新增 4 条宿主式测试——读 `child.locale` 必抛的严格 Proxy、apply 注入路径注册、降级原因与占位文案、表单状态明细；176/176 通过。
- **真实宿主验收**（ego lite → `http://127.0.0.1:56646`，未重启 Desktop）：卡片渲染（`[data-dsh-structured-config]`）、占位消失、五个区块（外观 / 行为 / 人格 / 输出深度 / 预览）齐全；切换「子代理注入」写回 `false → true → false` 并出现「已保存」。截图：`.tmp/ego-137/1.3.7-detail-ready.png`。

## 1.3.6 — 2026-11-27

**English**

- **Fix the 1.3.5 client-entry regression (cards / persona rendering stayed raw code blocks)**: 1.3.5 opened `apply` with `configFallbackSlots = ctx?.slots ?? null`. This plugin exports `inject: []`, and the `slots` service is provided by a sibling fiber (ui-renderer); Cordis 4.1.0's context proxy rejects undeclared service reads with `Error: cannot get property "slots" without inject`. The throw happened on the first statement of `apply`, before `enable()`, so the whole client half — persona cards, visual skin, sidebar entry — failed to activate and every `persona` code-block envelope was left as raw text. The direct read is gone: the bundle-config placeholder is now installed only from `ctx.inject(['slots'], (child) => child.slots)`, and `inject: []` stays so message decoration never depends on the settings service. Placeholder register / dispose failures are contained (`configFallbackFailed`) and only cost the settings card.
- **Regression**: 2 new host-style tests load the shipped `lib/client.js` under a Cordis-like proxy that throws on any undeclared service read. They assert `apply` never reads `ctx.slots` and never throws, the visual layer + observer are installed before slots arrive, the placeholder registers only after the async slots callback with key `dsh-structured`, a rejected `register` does not escape, and persona envelopes still decorate into `normal` / `short` cards. npm test: 172/172.

**中文**

- **修 1.3.5 的客户端入口回归（卡片 / 人格渲染全部退回原始代码块）**：1.3.5 在 `apply` 第一行写了 `configFallbackSlots = ctx?.slots ?? null`。本插件导出 `inject: []`，而 `slots` 服务由兄弟 fiber（ui-renderer）提供，Cordis 4.1.0 的 context 代理对未声明服务的属性读取直接抛 `Error: cannot get property "slots" without inject`。异常发生在 `apply` 的第一条语句、`enable()` 之前，整个客户端半区（人格卡片、视觉皮肤、侧边栏入口）都没激活，于是所有 `persona` 代码块信封都以原始文本显示。修复后彻底移除裸读：占位注册只通过 `ctx.inject(['slots'], (child) => child.slots)` 安装；`inject: []` 保持不变，消息装饰绝不依赖设置页服务。占位 `register` / dispose 失败全部收敛（`configFallbackFailed`），最坏只丢设置卡。
- **回归**：新增 2 条宿主式测试，直接加载发布产物 `lib/client.js`，用会抛「未声明服务」的 Cordis 代理验证：`apply` 不读 `ctx.slots` 且不抛；视觉层与 observer 在 slots 到达前已就绪；占位只在 slots 异步回调后以 key `dsh-structured` 注册；`register` 抛错不外泄；persona 信封仍能装饰成 `normal` / `short` 卡片。npm test：172/172。

## 1.3.5 — 2026-11-27

**English**

- **Claim the bundle-config ledger key before any settings dependency**: the host's plugin detail page decides whether to render its settings area purely from its `plugins.bundle.config` ledger (`configured = ledger.bundles.has(pkg.name)`; the ledger is the set of `options.key` of slot entries). 1.3.4 moved registration out of `configForms.whileServed` but still registered inside `setupConfigPage`, behind `ctx.inject(['configForms','slots'])` plus silent `require` / primitives / `react.useState` / `form.set` gates; if any of them is unavailable the key never appears and the detail page renders no config section at all. The plugin now registers a placeholder entry at the top of `apply` (a plain string component, no React/settings dependency), and the real card replaces it when `setupConfigPage` runs. If the real card is later torn down, the placeholder is restored so the section does not disappear.
- **Diagnostics**: `console.info` lines `bundle config slot placeholder registered` / `bundle config card registered` make the next desktop restart tell which path won.
- **Regression**: 2 new tests — `apply` claims the slot key with no `configForms` at all, and the real card disposes the placeholder before registering. npm test: see release doc.

**中文**

- **先占住 bundle 配置账本 key，再谈 settings**：宿主插件详情页只看自己的 `plugins.bundle.config` 账本（`configured = ledger.bundles.has(pkg.name)`，账本即 slot entry 的 `options.key` 集合）决定是否渲染配置区。1.3.4 虽然把注册从 `configForms.whileServed` 里挪出来，却仍放在 `setupConfigPage` 内，要先过 `ctx.inject(['configForms','slots'])` 与 `require` / primitives / `react.useState` / `form.set` 四道静默门；任一环节不成立，key 就不存在，详情页整块配置区不渲染。现在 `apply` 入口先注册占位（纯字符串组件，不依赖 React/settings），真实卡片就绪后替换；真实卡片之后若被卸载，占位会恢复，配置区不会整块消失。
- **诊断**：新增 `console.info` 两行（占位 / 真实卡片注册成功），下次重启桌面即可从控制台判断走的是哪条路。
- **回归**：新增 2 条测试——完全没有 `configForms` 时 `apply` 仍占住 slot key；真实卡片注册前撤掉占位。npm test 结果见发布文档。

## 1.3.4 — 2026-11-27

**English**

- **Keep the plugin-detail settings card independent of the sidebar entry**: the card registered itself inside `configForms.whileServed(['dsh-structured'])` — the host runs that callback only while its settings describe view serves the namespace — and the sidebar entry / panel mount-unmount shared the very same callback. The host's plugin-manager detail page renders its config section only when the `plugins.bundle.config` ledger contains this bundle's key, so any window where the describe was not served (or failed once at boot) left the detail page with description / install command / components / version / source and no settings card at all. Turning 侧边栏入口 off exposed it: the sidebar panel had been the remaining way into the settings, while the detail page had silently lost its card. The card now registers as soon as `configForms` is available, independent of `whileServed` and of the sidebar lifecycle; only `sidebar.panellist` + `main` follow `sidebarEntry`, and setup additionally kicks `describe().load()` once so the form can reach `ready`.
- **Fix a React hooks-order crash in the same card**: while the form was not `ready` the component returned before mounting its six `useState` / `useEffect` hooks, so an `idle` / `unavailable` → `ready` transition threw "Rendered more hooks than during the previous render"; the slot error boundary swallowed it and the section rendered empty. The card is now a thin shell (one snapshot read) plus a body mounted only when ready.
- **Regression**: 3 new tests — the detail card registers with `sidebarEntry=false` and a describe that never serves the namespace (its 侧边栏入口 switch still reads `false` and writes `true`), sidebar toggles never re-register or unmount the card, and a hook-count guard reproduces the old crash. 168/168 tests pass.

**中文**

- **插件详情页设置卡与侧边栏入口解耦**：配置卡原先注册在 `configForms.whileServed(['dsh-structured'])` 的回调里——宿主只在 settings describe 已服务本命名空间时才调用它——而侧边栏入口 / 面板的挂载卸载又和它共用同一个回调。宿主插件管理器的详情页只在自己的 `plugins.bundle.config` 账本里有本插件 key 时才渲染配置区，所以 describe 未服务（或启动时拉取失败过一次）时，详情页只剩描述 / 安装命令 / 组件 / 版本 / 来源，完全没有设置卡。关掉「侧边栏入口」把这个问题暴露出来：此前进入设置的唯一入口就是侧边栏面板，而详情页其实早已静默丢卡。现在配置卡在 `configForms` 可用时立即注册，不再依赖 `whileServed` 与侧边栏生命周期；只有 `sidebar.panellist` + `main` 跟随 `sidebarEntry`，同时 setup 主动调一次 `describe().load()`，让表单能进入 `ready`。
- **修同一个配置卡的 React hooks 顺序崩溃**：表单未 `ready` 时组件提前 return，ready 后才挂载 6 个 `useState` / `useEffect`，`idle` / `unavailable` → `ready` 会抛 "Rendered more hooks than during the previous render"，slot 错误边界吞掉后卡片整块空白。现改为「薄壳（只读一次快照）+ ready 后才挂载的 body」。
- **回归**：新增 3 条测试——`sidebarEntry=false` 且 describe 永不服务时详情页配置卡仍注册（「侧边栏入口」开关读到 `false`、可写回 `true`），切换 sidebarEntry 不重复注册也不撤销配置卡，hooks 数量守卫复现旧崩溃；168/168 通过。

## 1.3.3 — 2026-11-27

**English**

- **Make the inner-OS tail readable**: the 💭 line (`.dss-persona-suffix`) was 12px in `--dss-ink-3` (`#667085` light / `#8A92A0` dark, ≈4.8–5.0:1 on the page) — the smallest and faintest text in a reply. It now renders at ≈13px (`calc(var(--dss-code-size) * 13 / 12.5)`, still following the host code font size) in `--dss-ink-2` (`#475467` light / `#B7BDC9` dark, 7.7–8.0:1) with 1.6 line height, in both the live chat stylesheet and the settings-page preview stylesheet.
- **Regression**: the static gate pins every `.dss-persona-suffix` block to ink-2 + 13/12.5, rejects any ink-3 variant, and additionally requires the live `CSS` block (not just the settings preview) to carry the rule; 165/165 tests pass. No runtime or contract change.

**中文**

- **内心OS 尾缀可读性**：💭 行（`.dss-persona-suffix`）原为 12px / `--dss-ink-3`（浅色 `#667085`、深色 `#8A92A0`，纸面上约 4.8–5.0:1），是回复里最小最淡的一行。现改为约 13px（`calc(var(--dss-code-size) * 13 / 12.5)`，仍跟随宿主代码字号）、`--dss-ink-2`（浅色 `#475467`、深色 `#B7BDC9`，约 7.7–8.0:1）、行高 1.6；真实聊天样式与设置页预览样式同步。
- **回归**：静态门禁把每一份 `.dss-persona-suffix` 规则都锁定为 ink-2 + 13/12.5、拒绝 ink-3 回退，并额外要求真实会话所用的 `CSS` 活样式块（而非只有设置页预览）带该规则；165/165 通过。无运行时或合同变更。

## 1.3.2 — 2026-11-27

**English**

- **Recognise literal persona envelopes (bare `<persona>` tags and bare JSON)**: some models skip the ```persona fence and emit literal `<persona>` … `</persona>` XML around the JSON, or put a bare `{"version":1,"kind":` object straight into the reply body; the host then renders the whole JSON as prose. `extractPersonaEnvelope` now also looks at top-level text nodes outside code blocks for (a) a `<persona>`/`</persona>` wrapper (case-insensitive, surrounding whitespace allowed) whose content is an envelope object, and (b) a text node starting with `{"version":1,"kind":` that balanced-parses to a complete JSON object. A real fenced envelope always wins; content outside the literal wrapper is preserved; text that only mentions `<persona>` without JSON, and ordinary JSON examples, are left alone. Recognised text runs through the existing strict / degrade renderer, and the wrapper is removed only when cards are actually produced.
- **Regression**: 4 new tests (real turn-31 tag envelope, bare JSON start, ordinary code-block JSON example, `<persona>` mention without JSON); 163/164 pass. The pack-size guard baseline is updated to the new 1.3.2 tarball size (64 files).

**中文**

- **识别字面量 persona 信封（`<persona>` 标签 / 裸 JSON）**：模型偶尔不写 ```persona 围栏，而是把 JSON 包在字面 XML `<persona>…</persona>` 里，或直接在正文写以 `{"version":1,"kind":` 开头的裸对象，宿主按普通文本渲染，整段 JSON 摊给用户。`extractPersonaEnvelope` 现在会在代码块之外的顶层文本节点上补认两种来源：(a) `<persona>` / `</persona>` 包裹（大小写不敏感、允许前后空白）且内容为信封对象；(b) 以 `{"version":1,"kind":` 开头、能平衡解析出完整 JSON 对象的文本。正常代码块信封优先，字面量不抢；包裹外正文保留；只提到 `<persona>` 而没有 JSON、以及普通 JSON 示例都不处理。识别后走既有严格 / 降级渲染路径，只有真正出卡时才摘掉字面量外壳。
- **回归**：新增 4 条测试（实机 turn 31 标签信封、裸 JSON 起始、普通代码块 JSON 示例、无 JSON 的 `<persona>` 字样）；163/164 通过。pack 体积基线已按 1.3.2 新包体（64 文件）更新。

## 1.3.1 — 2026-11-27

**English**

- **Fix ghost empty items in the suggestions card**: when a `normal` envelope is missing one closing `}` and falls back to the degrade / salvage path, `salvagePersonaText` used `indexOf(']')` to find the end of the suggestions array. When the suggestion text contains brackets such as `[ROUTE]`, the start position lands inside the string, and the following 'bare string pickup' treats the `,` between a quoted pair as a suggestion, so the card gains two empty shells, '4 ,' and '5 ,' (seen on session-231e). The array end is now decided by a scanner outside strings, the pickup start is aligned with it, field names are skipped, and fragments left with only punctuation are dropped; the strict path and the existing degraded shapes are unchanged.

**中文**

- **修复建议卡幽灵空项**：normal 信封因缺一层 `}` 走降级 / 抢救路径时，`salvagePersonaText` 用 `indexOf(']')` 找建议数组结尾——建议文本里写了 `[ROUTE]` 这类中括号时，起点落进字符串内部，随后的「裸字符串补收」把引号对之间的 `,` 当成建议，建议卡于是多出「4 ,」「5 ,」两条空壳项（实机 session-231e）。现在数组结尾只在字符串外由扫描器判定，补收起点与之对齐，跳过字段名并丢弃只剩标点的残片；严格路径与既有降级形态行为不变。

## 1.3.0 — 2026-11-27

- **修复身份头关闭时内心OS（💭）不渲染**：normal 信封里带了合法 `innerOs`（≤30 字），但信封因多余字段 / 内层引号 / 缺闭合等原因走降级或抢救路径时，重建内容只拼结论 / 建议 / 风险，把 `innerOs` 丢掉了——界面上三卡照出、卡片下方没有 💭。现在宽松还原（`buildLenientPersona`）与抢救（`salvagePersonaText` / `renderPersonaError`）都会保留合法 `innerOs`；身份头开关仍只控制头像 / 名字 / 签名，内心OS 开关仍独立生效。
- **README 三端国际化**：README.md 改为英文默认版，新增 README.zh.md 与顶部 English / 中文 切换；docs/I18N.md 记录语言策略与术语表。
- **设置页跟随宿主语言**：新增 258 条 zh / en 词典（186 条界面文案 + 72 条预览样例），跟随 DSH 宿主 locale（zh / en，未知语言回退英文），运行时切换即时重渲染；人格专名、命令与代码样例保留原文。

## 1.2.2 — 2026-11-26

- **侧边栏入口可关闭 / 开启**：设置页行为区新增「侧边栏入口」开关（`sidebarEntry`，默认开启）。关闭后立即卸载侧边栏入口与同名面板，插件板块里的设置页不受影响；再次打开即恢复。

## 1.2.1 — 2026-11-26

- **修复「有卡无风格」**：风格段（order 10250）不是最后一段，模型优先跟随尾部提醒。persona 启用且 tone JSON 有效时，尾部提醒末尾追加【本轮风格（硬提醒）】：带风格原文（去换行，沿用 sanitizeToneText 防护），要求正文（结论 / 要点 / 建议）必须至少两处自然体现该风格，表格单元格 / 代码 / diff / 报错保持中性。
- **修复「有开关无 💭」**：personaInnerOsEnabled 为真时，同一段尾部提醒要求 normal / table 回复必须包含 innerOs 字段（≤30 字、第一人称、不复述任务、不解释），short / code / diff / error 可省；人格关闭时两行都不出现。这是对 1.2.0「有卡无风格 / 无 💭」的修复。

## 1.2.0 — 2026-11-26

- **设置页重做**：单页分区（总开关 / 外观 / 行为 / 人格 / 输出深度 / 预览）；插件总开关移到标题行右侧，删除独立总开关区块；删除无意义的视觉层开关；页面居中、顶部留白、面板内可滚动。
- **内容合同与人格拆分**：插件总开关 / structured 开启即注入 normal/table/short 内容合同；人格只控说话风格、前后缀与身份头；身份头独立开关；关闭人格/身份头仍出多卡；旧消息不回溯。
- **输出深度三档**：入门 / 普通 / 专业，默认普通、无关闭；只改解释量；预览讲解卡随档位变化，并标注 eli5 出处。
- **自定义三色**：真 HSV 拾色器（SV 面板 + 色相条 + HEX + 吸管），无预设色板；仅选「自定义」时显示；对比度 / 色相校验。
- **内心OS**：服务端 `personaInnerOsEnabled`、模型 `innerOs` 字段、卡片外尾缀位置渲染 `💭 …`；删除开场 / 收尾自定义输入。
- **风格预设**：预设示例驱动预览结论卡；emoji 恢复 ☺ 弹层；风格组包含说话方式 + 内心OS。
- **收口**：尾部提醒固定开启、视觉层固定开启，均不再提供开关；外观顶部四套默认主题，自定义单独一行；色块未选中时灰色禁用，选中后启用；拾色器取消 / 确认并修复拖动跳色；预设不覆盖昵称 / 自称，中二去掉「本座」；讲解卡跟随主题 / 自定义色。
- **修复身份头样式失效**：活 CSS 的身份头规则写成 `.dss-scope .dss-persona-head …`，要求祖先带 `dss-scope`；但身份头自身才是 token 载体（`class="dss-scope dss-persona-head"`），真实聊天结构里这些规则全部落空——头像回落自然尺寸、名字回落 UA 700、间距丢失。改为 `.dss-scope.dss-persona-head …` 自持作用域后恢复 38px 头像 / 650 字重 / 10px 间距，并加静态门禁防回退。
- **修复人工样式门禁失效**（自 1.1.0 起）：探针仍按 v5 标记取样（`.dss-status` 胶囊、`data-dsh-structured-card-type`），1.1.0 已改 class + `data-dsh-structured-status-cell`，ego worker 在 null 上取值直接崩。重写两份夹具（用 `lib/client.js` 真实出口生成）与探针取样，期望值全部重挂到 CSS token 关系；证据新鲜度从「工作树必须等于 HEAD」改为 treeHash 绑定（允许未提交工作树，STALE 判定不降）。
- **文档与截图**：README 新增 1.2.0 单页设置页与自定义三色拾色器实机截图（真实 Desktop 界面，裁切到设置面板，不含会话 / 工作区信息）；`screenshots.json` 增至 10 张。
- **回归**：150/150；对比度 80、色相 12、计算样式 10×10、style-gate PASS、desktop-check 30 PASS。

## 1.1.10 — 2026-11-23

- **表格卡加三层编号**：结论要点用大写 `A/B/C`，表格首列行索引用小写 `a/b/c`（插件按行序生成，表头不编号），建议保持 `1/2/3`，风险不编号；正文可用 `Aa1` 组合引用（结论 A + 表行 a + 建议 1）。行索引通过 `data-dss-row-index` 属性 + CSS `::before` 渲染，不写入单元格文本，复制表格时 TSV 保留 `a 标签`。
- 对齐修正：结论 / 建议圆点伪元素下移到 `top:2px`，与首行正文视觉居中；表行索引与首列标签同基线。
- 合同同步写入 PersonaMode：三层编号不得混用，模型不自己写行索引。
- README / `screenshots.json` 新增表格卡三层编号示意（`12-layered-index.png`）。
- 回归：131/131 通过（新增表行索引分层、TSV 保真与视觉基线断言）。

## 1.1.9 — 2026-11-22

- **截图改为渲染示意**：01 / 09-theme-light / 09-theme-dark / 10-theme-dark 四张改用插件真实 CSS 与默认头像渲染，不含任何会话内容；README 前四张换成渲染图，06 / 07 / 11 收进「历史实机图」折叠区。
- 同步修正仓库 pack 基线（截图体积变化）与截图说明；无运行时行为变更。
- 回归：129/129 通过，pack 测试按新基线通过。

## 1.1.8 — 2026-11-22

- **结论卡支持要点列表**：`conclusion.body` 那段大段散文换成 `points`（1–4 条，每条一个事实、≤32 字），渲染成 A/B/C 字母圆圈的要点行；`body` 只保留给历史消息兼容。合同同步写入 PersonaMode，模型改用要点而不是把内容揉成一段。
- 建议卡编号从 `01/02/03` 改成 `1/2/3`；风险卡锁死单句，多条风险改走 `table`。两套编号分工：要点引用 A/B/C，建议引用 1/2/3。
- 修复 `desktop-check` 的假 PASS：不再信任 `~/.dsh/tmp/desktop-runtime.json`（实测仍记 0.2.1-rc.5，真实宿主已是 0.2.2-rc.5），改为读 Windows 卸载注册表的 DisplayVersion，并支持 `--host-version` / `DSH_DESKTOP_VERSION` 显式指定；只拿到旧 json 时降级为 WARN。
- `dsh.compatibility.dshReleases` 补登记 `0.2.2-rc.5`。
- 回归：129/129 通过（新增 points 渲染 + 纯文本断言）。

## 1.1.7 — 2026-11-20

- 修复 persona 信封中途闭合时把 JSON 残片渲染进卡片：真实会话原文（`session-3f71fe87` seq 432，body 落根 + 根对象提前闭合）回归通过；修复顺序改为先删错位 `}`、再走引号兜底。
- 修复：工具步骤间的中间叙述消息（无 persona 信封）不再挂身份头——此前会显示头像但没卡片，看起来像人格回复；现在只有真正的 persona 回复才挂头/出卡。
- 兼容 DSH desktop `0.2.1-rc.5`：`engines.dsh` 补 `>=0.2.1-rc.0 <0.2.2`，`dsh.compatibility.dshReleases` 登记 rc.5；实测桌面加载 1.1.6 时 persona 卡 / 表格 / 主题渲染正常。
- 新增 DSH（黑白原色）主题：跟随 DSH 宿主的黑白灰层次，卡片 / 表头 / 边框 / 强调色全部走中性灰，状态用灰阶 + 符号区分。设置页主题在最前面新增 `DSH` 一项，DeepSeek 蓝等原有主题原样保留、默认值不变。
  - 面板 / 卡面 / 正文 / 边框 / 强调色全部映射到 DSH 宿主 alias 变量（`--dsw-alias-bg-*` / `label-*` / `border-*`），明暗随宿主自动切换；状态列也用灰阶 + ✅/⚠/❌ 符号区分，不引入任何彩色。
  - 门禁：对比度 4×2 全组 80 项、色相 12 项（灰阶无色相，按 chroma 跳过）、计算样式 8 主题块 × 10 项全过；127 项回归绿。

## 1.1.6 — 2026-11-18

- 修复 **表格列宽按列数硬分：序号列被撑成空白、正文列被挤窄、尾列吃掉一半**（2026-11-18 实机三例：两列「类别 / 发现与判定」首列约 95px 折行；三列「# / 昨天提的 / 现在」序号列 1 个字符却占 26%；三列「漏洞 / 为什么能绕过 / 状态」中间正文只剩 18%、尾列吃掉 56%）。根因：宽档只按 `data-dsh-structured-cols` 套 26% / 18%，不看内容，也不分首尾列角色。
  - 改为 **按内容定宽**：`decorate` 逐列统计最大显示宽度（CJK / emoji 记 2、ASCII 记 1，含表头），≤12 单位的列在 `th`/`td` 上标 `data-dsh-structured-col="narrow"`，CSS `width:1%;white-space:nowrap;min-width:0` 贴住内容；其余列交给 auto 布局按内容分配。
  - 尾列（状态 / 备注）在「3 列以上、中间列明显更长（≥ 尾列 + 6 单位）」且自身不窄时封顶 32%（`data-dsh-structured-tail="capped"`），避免备注列吃掉正文列；两列表不封顶。
  - 流式半截表不测量（复用 `data-streaming` / `data-chat-running`），避免列宽半路跳；单元格补 `overflow-wrap:anywhere`，URL / 路径不再把表撑宽。
  - 合同同步：首列标签 ≤10 个汉字、尾列状态 / 备注 ≤12 个汉字，解释放中间列（人格合同 + 结构化规则）。
  - 回归：CSS 断言 + 计算样式四组 fixture——索引表首列 40px / 中间 86.5%，三列正文表中间 56.3% / 尾列 31.8%，两列表标签列 92px；主题 6×9 全过、127 项全绿。

## 1.1.5 — 2026-11-17

- 修复 **表格信封漏写 `"rows":` 键导致整条无卡**（2026-11-17 实机：`session-3b2f63dc` 73 条回复里 17 条命中）：模型把行数据写成 `"table":{"head":[…],[行1],[行2]]}` —— 既缺 `"rows":` 前缀，结尾还多一个落单 `]`。解析失败后整条降级成纯文本，界面上只剩身份头。
  - 解析失败路径新增识别：把 head 之后的连续裸数组整体包成 `"rows":[…]`，并吃掉紧随其后的落单 `]`。
  - 行比表头短时补空单元格（不删内容）；行比表头长则放弃修复——截断会丢信息，宁可降级。
  - 实测效果：该会话 43 条信封，修复前 26 条出卡 / 17 条降级；修复后 **42 条出卡**，仅剩 1 条真截断（字符串未闭合）仍降级。
  - 只在「解析已经失败」的抢救路径生效；正常信封与普通 json 代码块行为不变（有反例断言）。
- 回归：新增四条断言（多行裸数组 + 落单 `]` / 单行裸数组 / 短行补齐 / 普通 json 不被当信封），全套 **127/127**。

## 1.1.4 — 2026-11-17

- 修复 **状态单元格底色从未生效**（1.1.0 起）：issue #5 把状态胶囊换成属性选择器时没算特异性——`.dss-scope .dss-table tbody td{background:transparent}`（0,2,2）压过状态色规则（0,2,1），浏览器算出来的 background 一直是 `rgba(0,0,0,0)`。可见后果：状态列只剩左侧 3px 色条、没有浅色底，而 CHANGELOG / README 一直写着「浅底 + 色条」。
  - 状态色选择器加上 `.dss-table tbody`（0,3,2），重算后 6 个主题块 × 7 项全部通过。
- **三套主题的语义色各自归位**（Boss 2026-11-17：修必须三款主题一起适配）：深色模式下 codex / anthropic 的 warn、error 此前与 deepseek 共用同一组 rgba——计算样式实测三套完全相同。现在 codex 用 `#facc15` / `#fb7185`（黄 / 玫瑰），anthropic 用 `#e8aa5a` / `#f97066`（土黄 / 珊瑚），deepseek 保持 `#fbbf24` / `#f87171`；三种状态 × 三套主题 × 浅深共 18 个组合两两可区分。
- 校验方式升级：新增 **真实 Chromium 计算样式校核**（`.tools/computed-style-check.mjs`，headless Edge，不弹窗口）——渲染 6 个主题块后读 `getComputedStyle`，断言状态底色、左侧色条、卡片圆角、复制按钮常驻透明度、三列 / 四列宽档，以及「三套主题同名状态的底色两两不同」。这类特异性覆盖问题静态 CSS 断言看不出来，算出来的值能。
- 回归：新增断言「状态色选择器必须带 `.dss-table tbody`」，全套 **126/126**；对比度 60/60、色相距离 12/12 仍全过。
## 1.1.3 — 2026-11-16

- 修复 **信封写短就整条掉卡**（2026-11-16 实机：`session-87d46d52` turn 110 / 111 连续两条）：模型只写到 `conclusion` 就收尾——`suggestions` / `risk` 整段没写，最后一个 `}` 只闭合了 `conclusion`，根对象没闭合。`JSON.parse` 直接失败，整条回复降级成普通文字（身份头还在、卡片全没了）。
  - 解析失败时新增「补齐闭合括号」修复：字符串外按配平补 `}` / `"`，补完能解析就按正常信封渲染。
  - 这条修复路径允许缺 `suggestions` / `risk`：缺哪段就少哪张卡，**结论卡照出**，不补空卡、不把整条回复判死。
  - 完整信封（三卡齐全）与其它畸形形状（尾部多余 `}`、内层引号、suggestions 提前闭合）走原有路径，行为不变。
- 表格列宽提示只对三列表生效：26% / 18% 这套宽档此前对所有表格无条件生效，四列以上的表格在窄窗会被压成一字一行（390px 实测复现）。现在 decorate 时把真实列数写进 `data-dsh-structured-cols`，CSS 只对 `cols="3"` 应用宽档；`.dss-table-wrap` 允许横向滚动，≤560px 时表格保底 520px 宽——窄屏改为横向滚动而不是挤成竖排。
- 块外正文回到原位置：模型常把开场白写在信封前（近两周 680 条信封里 137 条带块外正文），此前一律追加到卡片之后，等于把开场白搬到结尾。现在按 persona 块下标切成前 / 后两组，前置正文留在卡片上方、后置补充留在下方。
- 删掉 `.dss-status` / `.dss-status-*` 剩下的死规则：1.1.0 起状态只写属性、不再插胶囊节点，这些规则没有任何代码创建。新增常驻机检「CSS 里的每个 `dss-*` 类都必须有代码创建」，防同类死规则再悄悄回来。
- 删掉两个没人调用的死函数（`clearStatusPills` 是状态胶囊时代的余孽、`ambiguousQuotePositions` 是引号修复的废弃分支），`lib/client.js` 194041 → 191877 B。新增静态死代码审计：顶格局部常量/函数若只在定义处出现一次即报出。
- 修复 **写坏的 persona 头部被摊成代码块**（2026-11-16 实机：模型只回了 `{"version":1,"kind":"text"}`）：严格检测只认 normal / short / table，kind 非法就不被当作信封，整条回复以一个「代码块」把 JSON 展示出来。现在把「version=1 + kind 任意字符串 + 只含合同键」这种形状也认作信封尝试，走既有降级路径：移除原始块、给出一句能看懂的原因（如「kind「text」不在合同内」），并且**不把 JSON 摊给用户**。普通 JSON 代码块（带合同外键）不受影响。
- 修掉行内粗体被卡片标题规则吃掉：CSS 的 `:first-child` 只看元素节点，段落以 `**粗体**` 开头时 `strong` 就是 first-child，会被「正文首卡标题」规则渲染成 19px 衬线大标题（1.1.3 引入行内标记时带出来的）。现在行内节点带 `data-dss-inline`，标题规则全部排除它。
- 人格尾部提醒补一句「字段必须写全：conclusion / suggestions（1-5 条）/ risk，最后一个 `}` 不能漏」。
- 卡片正文与人格表格单元格支持两种行内 markdown：`**粗体**` 与 `` `代码` ``。模型常在 lead / body 里写标记，卡片是自建 DOM（不走 innerHTML）所以此前会原样露出 `**`；现在按标记建 `strong` / `code` 节点，`textContent` 天然不带标记，复制仍是净文本。
- 人格合同补一条口径（roadmap C 的遗留项）：普通汇报一律走 persona 块，`dsh-ui` 只能旁挂在卡片之外做图表 / 表单，不得替代结论、建议、风险三卡——长会话里模型倾向拿 GenUI 当主卡，正是「只有身份头、没有三卡」的另一条来路。
- 清理 198 行死代码：`V5_TOKENS` / `V5_COMPONENTS` 两个早前版本遗留的 CSS 常量从未被引用（活 CSS 是后面第三块 `CSS`），删掉后 `lib/client.js` 从 207591 B 降到 194406 B。
- 流式闸门对齐宿主真实信号：`app.asar` 里 AssistantMarkdown 根节点流式时写 `data-streaming`、ChatView 运行行写 `data-chat-running`，两者值都是**空串**（靠「有无属性」判断）。原先按 `[data-chat-running="true"]` 匹配永远落空；现在按属性存在判断，半截信封在流式期间保持 pending、结束后再出卡，不再随每个 token 重排。
- 状态胶囊 / 状态单元格 / 建议卡序号圆点 / 复制成功勾的颜色改走主题变量：这四处此前写死浅色（`#dcf3e7` / `#ecfdf3` / `#12b76a` / `#f79009` / `#f04438`），切到 Codex（青绿）与 Anthropic（土褐）时胶囊和色条不跟主题走，和卡片底色是同一族 bug。深色主题那 7 条写死的 rgba / hex 覆盖随之删除（主题变量已按主题定义）。顺带删掉 `.dss-status-success/warn/error` 六条死规则——issue #5 起状态只写属性、不再插胶囊 class，这些规则没有任何代码创建。机检：活 CSS 里非变量定义的声明**已经零硬编码 hex**（`--dss-*` 定义本身除外）。
- 修掉整条回复复制按钮残留的 `opacity:.4` 覆盖：它比卡片 / 表格按钮（常驻 `.6`）更淡，同一条回复里深浅不一致。
- 回归：新增信封缺字段、表格单元格行内标记、复制按钮透明度、流式属性形状四条断言，另加一条静态机检「活 CSS 引用的每个 `--dss-*` 变量都必须有定义」（防再出现 `--dss-table-bar` 那种靠 fallback 蒙对），全套 **125/125**（后续提交又补了配色六块覆盖、标题规则排除行内标记、死类名与死函数机检）；语料回归用最近一周真实会话里的 **623 条信封**跑当前 lib，除脚本误抽的 3 条示例外全部出卡。

## 1.1.2 — 2026-11-15

- 修复 **切主题后卡片不变色**：主题只换 `--dss-*` 变量，卡片 / 表格 / 代码块的底色却是硬编码 hex（`#eef4ff` / `#f0faf4` / `#fffbf3` / `#f5f3ff` / `#ecfeff`），于是「文字颜色变了、卡片底色没变」。现在这些底色统一走 `var(--dss-blue-soft)` / `var(--dss-green-soft)` / `var(--dss-amber-soft)` + `var(--dss-paper)`，三套主题（含深浅）自动跟随。
- 三套主题各自一套卡片配色，**卡面样式保持统一**（圆角 / 边框 / 阴影 / 结构一致，主题风格只由配色表达）：DeepSeek 结论 `#eff6ff` / 建议 `#f0faf4` / 风险 `#fffbf3`，Codex `#eef8f5` / `#eef6ea` / `#fdf7ea`，Anthropic `#fbf5f1` / `#f4f5e2` / `#fcf3e2`；深色版透明度统一在 `.14–.16`，只保留色相差异、不再高饱和。
- 主题调性各自归位：DeepSeek 蓝调、Codex 绿调、Anthropic 土褐调。表头底色 `--dss-head-bg`、表格左边条、表头文字 `--dss-th-text` 全部跟各自主题主色——此前 DeepSeek 还残留 teal（`#115e59` / `rgba(13,148,136,…)`），出现「蓝主题配青绿条」。
- 卡片 / 表格复制按钮改为**常驻可见**（`opacity:.6`，hover 加深到 1，触屏 `.85`），不再 hover 才出现。
- 修复 **长对话里卡片整段掉光**（`ops-ptc` 会话从 turn 11 起）：人格模式与通用尾部提醒互斥后不再补任何提醒，模型在「短回复 / 催进度 / 解释 / 等待」这类回合会漏掉 `persona` 信封，整条回复降级成普通文字（身份头还在、卡片全没了）。现在人格模式注入**只讲信封**的专用尾部提醒，合同补一条「任何回复都必须是信封：短答用 short，解释 / 催进度 / 等待 / 报错说明用 short 或 normal」，「缺块」说明也改成「降级成普通排版（这条回复就没有卡片）」。
- 回归：新增断言（人格提醒三分支、合同必备句、卡片 / 表格 / 代码块底色必须引用主题变量、三套主题绿 / 琥珀 soft 两两不同、卡面样式无主题级覆盖），全套 **118/118**。

## 1.1.1 — 2026-11-15

- **卡片级复制**（B 站用户反馈「想在输出文字里任意选择复制」，roadmap B 项）：每块内容都能一键复制，五档粒度——结论卡 / 建议卡 / 风险卡 / 表格 / 整条回复。
  - 复制内容一律**净内容**：不带卡标签（结论 / 建议 / 风险）、不带身份头、不带开场与收尾签名；卡片内换行保留，列表按 `1. / 2.` 摊开。
  - 表格复制为 **TSV**（制表符分列、单元格内连续空白折叠），粘进 Excel 直接分列。
  - 按钮与代码块复制共用同一套图标与「已复制」反馈；hover / 键盘 `:focus-within` 才显示，触屏（`@media (hover:none)`）常显半透明。
  - **幂等**：连续 `decorate` 10 次按钮数不变（流式 + MutationObserver 反复进入也不重复插）。
- 回归：新增卡片级复制测试（五档按钮齐备、净文本逐字比对、TSV 逐字、aria-label、幂等），全套 **114/114**。

## 1.1.0 — 2026-11-15

版本线切到 1.1.x（不再继续堆 1.0.x 补丁号）。内容与 1.0.18 完全相同，只是版本号另起一段：1.0.18 上线约二十分钟后由本版取代，npm 上 1.0.18 已标记 deprecated 指向本版。

- 修复 **P1 渲染崩溃**（issue #5）：带 `✅` / `⚠` / `❌` 开头单元格的状态表格，插件会把该单元格 `textContent` 清空再塞一个自造胶囊节点。React 之后对同一单元格 reconcile 时找不到原文本节点，抛 `NotFoundError`（宿主日志里的 `DOMException`），宿主 `SlotErrorBoundary` 随之把整个 `conversation.chat.node` 换成空 div —— 整条回复空白，刷新依旧空白。现在状态只写属性（`data-dsh-structured-status-cell="success|warn|error"`），视觉交给 CSS 属性选择器（浅色底层色 + 左侧色条），**不改 React 受控子树**，单元格原文完整保留。
- 修复 **主题切换不生效**：设置页有 DeepSeek / Codex / Anthropic 三个选项，但三套配色从未落地——`body[data-dsh-structured-theme]` 属性一直在写，CSS 里却没有任何选择器消费它，三套 `.dss-scope{}` 变量按顺序层叠，结果永远是最后一套（deepseek）。现在补齐 Codex（中性灰 + OpenAI 绿）与 Anthropic（暖米 + 橙棕）两套浅色配色及其深色变体，主题属性真正生效。
- 修复 **复制会带上装饰**：配置页承诺「开场与收尾只在界面展示、复制不带」，但代码没做。身份头 / 开场 / 收尾现在统一 `user-select:none`，选中复制只留正文。
- 同类写法收口：卡片标题不再 `strong.textContent = label` 覆盖文本（改为只写 `data-dsh-card-label`），标题条继续显示模型原文。
- 回归：新增真实 DOM 断言（状态表格单元格文本与子节点身份不变、`strong` 文本节点身份不变）+ CSS 契约断言（三套主题选择器必须存在、装饰文本不参与复制），全套 **113/113**。

## 1.0.18 — 2026-11-15（已被 1.1.0 取代）

与 1.1.0 同一份内容；发布后立即升版，本条目保留作审计记录。npm 上已 deprecated，请使用 1.1.0。

## 1.0.17 — 2026-11-13

- 代码块 banner 不再吸顶：宿主 `.bannerWrap` 是 `position:sticky` + 不透明底（用它遮住滚过的代码），我们为了卡片化清掉了底色——长代码块（超过一屏）滚动时，代码文字会从标题条后面穿出来、和标题糊在一起。现在把 banner 改为 `position:static`，卡片整体化，不再依赖底色遮罩。
- 代码块标签不再重复：宿主 banner 的语言位规则是「认识的语言显示语言，不认识或不写语言退回通用标签『代码块』」，我们又在前面固定加「代码 · 」，于是无语言代码块显示成「代码 · 代码块」。现在前缀只在有真实语言（`data-dsh-structured-lang` 存在）时出现。
- 卡片间距不再被 fenceSeat 吞掉：宿主给 fence 外层 `_fenceSeat` 设了 `margin:16px 0`，与我们 `.dss-code` 的 `margin:14px 0` 父子折叠后取 16px。现在只对「直接子级是 `.dss-code`」的 seat 归零间距，让卡片的 14px 生效；宿主的其它块（genui / diff）保持原间距。
- 回归：新增 CSS 契约断言（banner 必须 `position:static`、seated 卡片间距归零、前缀条件规则存在），全套 110/110。

## 1.0.16 — 2026-11-13

- 修复 DSH 0.2.2-rc.2 起 `MarkdownDelegate` 给带语言的 fence 新增 `.fenceSeat` 包裹层导致的「没包裹住」：persona 块从 markdown 直接子级变成 seat 子级，旧过滤把整个 seat 当「块外正文」保留，卡片正常出但下方残留原始 JSON。现在 `renderPersonaContent` 的块外正文过滤改为排除「子树含 persona 块」的节点，错误降级路径同步清掉空 `_fenceSeat` 容器。
- 兼容性声明：`dsh.compatibility.dshReleases` 新增 DSH `0.2.2-rc.3`（advisory；engines 区间 `>=0.1.7-rc.2 <0.4.0-0` 本就覆盖）。rc.3 已实测：渲染契约（`md-code-block` / `data-code-block-banner` / `data-code-block-content` / `_fenceSeat_13jw0_146` / `_markdown_13jw0_5` 等哈希类名）与 rc.2 逐项相同，`systemPrompt.section` / `getSectionOrder` 签名不变，隔离 DSH_HOME 下 `plugin add dsh-structured@1.0.15` PASS、`--dump-config` exit 0。
- 测试：新增 rc.2 真实形状的 seated fixture 回归（出卡 3 张 / 零 `.md-code-block` 残留 / 零空 seat / 块外正文存活）。

## 1.0.15 — 2026-11-13

- 兼容性声明：`dsh.compatibility.dshReleases` 新增 DSH `0.2.2-rc.1` / `0.2.2-rc.2`（advisory；engines 区间 `>=0.1.7-rc.2 <0.4.0-0` 本就覆盖）。rc.2 已实测：隔离临时 DSH_HOME 下 `plugin add dsh-structured@1.0.14` PASS、`--dump-config` 装配块零差异；宿主依赖树内 `dsh-client-ui-theme@0.2.2-rc.2` 字体契约（--dsh-content-font-size / --dsh-font-family-text / --dsh-font-family-code / --dsh-code-font-size）未变，1.0.14 的跟随逻辑直接兼容。
- 无代码改动；`engines` 区间不变。

## 1.0.14 — 2026-11-10

- 卡片与正文排版跟随宿主 ui-theme 的字体与字号设置：字体栈改用 `--dsh-font-family-text` / `--dsh-font-family-code`，会话内容字号改用 `--dsh-content-font-size`，代码字号改用 `--dsh-code-font-size`；标题 / 标签 / 表格等按原比例用 `calc()` 派生，未设置时与改动前逐像素一致。
- 设置页（UI chrome）字体族跟随宿主文本字体；字号保持不变（宿主明确 text 字号只影响会话内容）。
- 回归：皮肤样式断言包含宿主变量与回退值、卡片正文 / 代码块使用变量、组件内无写死 px 字号；style-gate 通过。

## 1.0.13 — 2026-11-10

- 修复裸 JSON 信封：模型偶尔不包 ```persona 围栏、直接把 JSON 写在正文里，此前整条回复按普通文本显示。现在从严识别「回复以 { 开头 + 含 ≥3 个合同特征键 + ≤8KB + 通过合同校验」的裸信封，还原成正常三卡，原始 JSON 从页面移除；不满足条件保持普通排版，正文贴 JSON 示例不会被误吃。
- 回归：裸 JSON 段落 → 三卡 + 零原始 JSON + lead/risk 可见。

## 1.0.12 — 2026-11-08

- 修复「降级就摊原始 JSON」：persona 块字段不合合同（例如 model 把 table 的 rows 写成 `状态`）时，
  1.0.10/1.0.11 会保留整段原始 JSON 加一句提示，卡片全丢。现在改为宽松还原：
  能解析出 lead / body / suggestions / risk 就照常出三卡；table 的 rows 缺失时，
  从同层的其它数组还原（含摊平成一维的数组按表头宽度切行），实在还原不了才加一句「表格未能渲染」。
  原始 JSON 不再展示给用户。
- 宽松还原同样不再截断超量内容：超过 5 条建议、超过 20 行的表格全部保留展示。
- 降级逻辑收口为一条规则：**能还原就出卡，还原不了退普通段落，任何情况都不展示原始 JSON**。
  原来三个出口（冲突保留原文 / 宽松出卡 / 正则抢救成段落）各自一套判断，行为不一致；
  现在只有一个出口：逐个 persona 块做宽松还原，第一个出卡，其余按正文展开，缺表格加一句提示。
- 截断回复不再整段消失：字符串没闭合时把该字段的残文本保留下来（此前只剩一句提示，正文全丢）。
- 未定义字段（如多一个 `extra`）不再整条降级，内容完整即出卡。
- 回归：table 字段不合合同的实机载荷断言「三卡 + 表格 + 无原始 JSON + 重复渲染 DOM 稳定」。

## 1.0.11 — 2026-11-08

- 修复降级提示重复：persona 块解析失败且原文含 `table` 时，渲染器会保留原文并在前面加一句提示，
  但提示每次重渲染都插一次，实机一条回复出现 10 条重复提示。现在按 `data-dsh-plugin-generated` 去重，
  一条消息只保留一句提示，原始代码块仍然保留（不丢内容）。
- 回归：同一消息连续 decorate 10 次，提示恒为 1 条、原始块仍在。

## 1.0.10 — 2026-11-07

- 修复「回复一半就断」：模型在中文里直接写 ASCII 双引号（`"这份"低"不是系统的功劳"`）时，persona JSON 断在第一个内层引号上；1.0.9 的字段抢救只能抢到引号之前，渲染出来的三卡看起来像输出被截断。现在解析失败时先做 `repairInnerQuotes`——按结构判断字符串内的引号（维护对象 / 数组栈、区分键串与值串，值串只认其后紧跟 `,` `}` `]` 或结尾的引号为收尾），其余按内容引号转义，整段 JSON 恢复正常解析，字段完整渲染。
- 同一修复覆盖另外两类内容损失：① 值里出现 `{"a":1}` 这类片段时，内层引号后跟冒号不再被误判成键的收尾引号，lead 不再被砍到 `{` 为止；② 字符串里裸写换行 / 制表符等控制字符先转义，table 单元格含换行的回复不再丢掉整张表。
- 字段抢救路径同样先修引号再抢救：语法畸形且 version 非法等走到降级的情况，正文不再被裸引号截断成半句。
- 明确没有字数限制：合同与渲染器都不截断文本，之前的半句是 JSON 断在裸引号上、抢救逻辑只拿到前半段。
- 合同冲突不再吞内容：多个 persona 块、或一个块里塞两个顶层对象时，旧逻辑会删掉第一块 / 只渲染第一个对象。现在这两类判为冲突并保留全部原文，只加一句安静提示，不做任何删除。
- 回归：实机原文（lead / body / risk 各含未转义引号）、值内花括号、table 单元格裸换行、抢救路径完整性、多个内容块与多对象保留原文。
- 引号修复升级为回溯候选：内层引号后紧跟 ASCII `,` `]` `}` 时单次结构判定仍会误当收尾（`"他说"好",然后走了"`、table 单元格里的 `["X","Y"]`）。现在解析失败时回溯尝试把可疑引号改判为内容引号，并按「首尾带引号字符串 → 引号奇数个 → 转义数」排序挑最合理结果。
- 去重：抢救结果拿不到 `table` 时不再渲染三卡，改为保留原始块 + 一句提示——宁可丑，不许把整张表静默丢掉。
- 抢救路径的 suggestions 上限从 5 放宽到 20：超过合同上限 5 条时降级展示，但一条都不丢。
- 逗号分隔的两个顶层对象也判为合同冲突（原来只认紧邻或换行分隔），避免只渲染第一个。

## 1.0.9 — 2026-11-06

- 畸形 persona JSON 的可读降级：1.0.8 的 fail-open 只是把原始 JSON 留在页面上，显示成一大块代码，比错误卡更难读。现在解析失败时先做字段抢救——抽出 `lead` / `body` / `suggestions` / `risk`（含数组提前闭合后掉在外面的裸字符串），凑齐合同就按正常三卡渲染；凑不齐才降级成普通段落，原始 JSON 代码块一律移除。
- 覆盖场景：`suggestions` 数组提前闭合后写成 `"删除：…"` 裸串（video session 原样）、中途闭合、尾部多余 `}` 等语法类畸形。
- 校验失败但语法合法（多字段、超限、version 不符）仍降级为普通排版，不硬套卡片。

## 1.0.8 — 2026-11-06

- 合同错误卡下线：模型写坏 persona JSON（缺冒号、花括号错位、数组提前闭合等）时，不再把整条回复替换成「内容合同错误」卡。渲染器现在一律降级为普通排版——原文完整保留，只在控制台留一条 `console.warn` 供排查。用户最多看到一次「没套上卡片」，不会看到内部诊断。
- 覆盖的畸形形态：`Expected ':' after property name`、`Expected ',' or '}'`、`Unexpected non-whitespace character`，以及此前 1.0.7 修的中途闭合。修复尝试失败的块同样降级，不再报错。
- 回归：缺块 / 非法块 / 中途闭合 / 尾部多余 } / 不可见字符全部断言「legacy + 原文保留 + 零错误卡」。

## 1.0.7 — 2026-11-06

- 修复 persona JSON「中途闭合」被判死：模型把 `conclusion` 提前闭合、`body` 落到根上，body 后面多出的 `}` 提前关掉根对象，后续 `table` / `suggestions` / `risk` 变成尾随内容（`Unexpected non-whitespace character after JSON at position N`）。现在解析失败时会在该位置附近尝试删掉一个错位 `}`，并把根级 `body` 挪回 `conclusion.body`，通过内容校验即正常渲染；否则仍走错误卡并保留原文。
- 修复设置页两个 tab 宽度不一致：语气风格页根节点继承了 `.dss-config` 的 `max-width:760px`，比结构化输出窄一截；上限改为 100%，与宿主表单同宽。
- 回归：中途闭合（table / normal 两种 kind）用例；既有尾部多余 `}`、不可见字符、语义非法仍走 error 的用例全部保持。

## 1.0.6 — 2026-11-06

- 修复非会话界面被内容合同误判：打开第三方插件的设置页/详情页时，市场页会把项目 README 渲染成 markdown，插件此前把这段 README 当成 assistant 回复，于是在插件描述上方弹出一张「内容合同错误 / 未找到 assistant 消息容器」卡。现在不在任何会话容器内的 markdown 一律按外部界面处理——只走视觉层，不套内容合同、不挂身份头、不显示错误卡，原文完整保留。
- 会话内但定位不到 assistant 容器时改为 fail-open 走 legacy 排版，不再把内部诊断信息暴露给用户。
- 回归：新增「插件设置页渲染 README（标题 / 引用块 / 代码块 / 徽章）」用例，锁定非会话界面零错误卡、零身份头。

## 1.0.5 — 2026-11-05

- 修复 persona JSON 尾部多余字符导致整条回复判死：模型偶尔在合法 JSON 后多写 1–3 个 `}`，解析报 `Unexpected non-whitespace character after JSON at position N`。现在按 position 截断、去尾部 `}`（最多 3 个）重试，任一候选通过内容校验即正常渲染，并记 console.warn；全部失败才显示错误卡，原文保留。
- persona 合同新增一条：整个回复只有一个 JSON 对象，结尾只写一个 `}`，不要重复闭合。
- 回归：尾部 `}` ×1/×2/×3 三档用例，截断后语义非法仍走 error 卡。

## 1.0.4 — 2026-11-04

- 发布前两个严重 bug 修复（1.0.3 未发布，修复并入本版）：
  - 合法 persona JSON 被判死：模型输出里的不可见字符（ZWSP / ZWNJ / ZWJ / LRM / RLM / BOM / U+180E / NBSP / U+2007 / U+202F / U+2028 / U+2029 / NEL / VT / FF）会让 JSON.parse 报错并把整条回复替换成「内容合同错误」卡；现在解析前按码位剥离这些字符，解析失败时原文保留在错误卡下方。
  - 块外自然正文被静默删除：persona 块前后的正文现在保留在卡片下方；persona 块与其它代码块共存时不再误报「persona 内容块必须唯一」，只有多个 persona 块才算冲突。
- 行尾：`.gitattributes` 钉死 LF，`scripts/build.mjs` 输出折行尾，`lib/` 与 `src/` 跨检出保持逐字节一致。

## 1.0.3 — 2026-11-04

- persona 内容合同：模型只交一个 `persona` fenced JSON（version 1；normal / short / table 内容槽位），身份头、前缀、三卡（结论 / 建议 / 风险）、收尾由插件 `renderPersonaContent` 固定渲染；模型不再输出 Markdown 卡片。
- 人格默认开启：新配置默认 `personaEnabled=true`；显式关闭的配置升级后保持关闭。
- 语气字段扩为五项：昵称（userName，模型怎么称呼你）/ 自称（selfName，模型怎么称呼自己）/ 开场（prefix）/ 性格（style）/ 收尾（suffix）；昵称、自称 ≤20 字。
- 模板含头像：人格模板保存 / 恢复携带当前头像，默认模板烘焙内置鲸鱼头像。
- 渲染兜底：缺 persona 块走 legacy 普通排版并保留原文（缺块不报错）；块外自然内容容忍，不再弹「内容合同错误」；多块、JSON / 字段非法才显示错误卡；流式半截先保留原内容，完成且仍非法才报错。
- persona 合同压缩：注入文本从 2,157 字压到约 1,380 字。
- 人格只注入根会话（lead）：子代理（origin=subagent / delegationDepth>0 / parentSession）、委派、聊天 fork 会话硬排除，不受 `includeSubagents` 影响；header 缺失 fail-open。
- 发布前修复 ①（合法 persona JSON 被判死）：模型输出里的不可见字符（ZWSP / ZWNJ / ZWJ / LRM / RLM / BOM / U+180E / NBSP / U+2007 / U+202F / U+2028 / U+2029 / NEL / VT / FF）会让 V8 报 `Unexpected non-whitespace character after JSON` 并把整条回复替换成错误卡；现在解析前按码位剥离这些字符再试，报错时原文保留在错误卡下方。
- 发布前修复 ②（块外正文被静默删除 / 误报块冲突）：模型写在 persona 块外的自然正文不再被清掉，渲染后保留在卡片下方；persona 块与其它代码块共存不再误报「内容块必须唯一」，只有多个 persona 块才算冲突。

## 1.0.0 — 2026-10-31

- v5 回复皮肤：软面卡片台（12px 圆角 + 3px 左条 + 同构渐变面）；结论 / 下一步 / 风险线标题；表格蓝 tint 表头、26% / 18% 列宽、首列 600 墨字、三色状态签；代码浅色卡 + 线标题 + 双方框复制钮；深色卡面 / 表头 / 代码面 / 状态签全量适配；单一强调色 `#2563eb`。
- 语气设置页：去掉基础 / 进阶页签与 JSON 编辑；档案行（88px 头像可上传并压 128px JPEG dataURL + 名称 + 签名）+ 开场 / 性格 / 收尾 + 计数 + 64 格 emoji + 固定规则行 + 保存行 + 样式预览（普通 / 表格 / 代码）。
- Host：Config 增加 `personaEnabled/persona/personaRevision/personaName/personaSignature/personaAvatar`；独立 tone section（order 10250）；保存一次原子写六字段，旧宿主 fallback 读回 + 回滚；tone@1 schema / 64KB / 严格白名单不变，默认鲸鱼 style 清为纯语言描述。
- 模板只保留默认蓝色大肥鱼 + 用户另存；行内删除、删空提示、恢复默认；tone 注入 / skipIn 语义不变。
- 鲸鱼娘模板随包：`docs/1.0-PERSONA-WHALE.json` + `LICENSE-WHALE` + `NOTICE-WHALE`；CC-BY-NC-SA-4.0，非官方，不打包美术；构建从 JSON 单一源注入 host/client。
- 1.0.0 状态收口（2026-11-04）：桌面实机三主题×明暗截图、两会话 A 保存→B 即时生效、渲染兜底与身份头 live 抽查已完成；隔离 temp cwd P01–P10 基线与 beta/default-on 用户 gate 仍未执行；发布走 1.0.3。

## 0.9.9 — 2026-10-26

- 1.0 人格化 spec/schema：`persona.md` 追加层、结构规则始终由 base 注入、`style.md` 保留整份覆盖、profile 级、fail-open、读取顺序/优先级/长度建议/失败回退/迁移/隐私写入 `docs/1.0-PERSONA-SPEC.md`。
- 0.9.x 不实现人格：不加用户入口、不改设置页、不做人格市场/编辑器/预设包；只加三组 gate 夹具与 `docs/1.0-GATE.md`。
- Gate 未执行（0 名用户），0.9.9 标 **NO-GO / pending**；不排 0.9.10。最终 0.9 记录见 `docs/0.9-FINAL-RELEASE.md`。

## 0.9.8 — 2026-10-26

- 0.9.6 first-glance 视觉布局/字号/卡片结构冻结；只修复语义色冲突：Anthropic warn 从 `#92400E/#E0A458` 调整为 `#806000/#EAB308`，与 accent `#CC785C/#E8A087` 拉开 hue 距离；Codex 保持 `#10A37F/#34D399` 与 success `#116329/#3FB950`。
- 新增 `scripts/theme-hue-distance.mjs`（阈值 25°）与 12 项 accent/status hue 检查；60 项对比度仍全过。
- 新增 `docs/1.0-BASELINE.md`：10 条固定 prompt、注入 token 口径、首屏结构化率/散文率口径、`style.md` 整份覆盖迁移说明；实际 10-prompt 模型运行和 3×2 桌面截图未完成，明确标未验。
- 版本 0.9.8；只修 P0/P1，不加新功能。

## 0.9.7 — 2026-10-26

- `BUILTIN_STYLE_TEXT` 新增金额/美元符号规则：用 `\$` 转义或反引号包裹，不写裸 `$...$`；避免被宿主 `singleDollarTextMath` 解析成公式。
- README 保留宿主 `singleDollarTextMath` 已知限制并注明 issue #2 已关闭；不改 host、不 patch app.asar、不改消息内容、不引入公式依赖。
- 测试断言规则存在，并用真实 DOM 确认 client 不改写 `$...$`。

## 0.9.6 — 2026-10-25

- first-glance 视觉层级：statement 标题 24px、去掉卡头灰色图标、表格行高与表头密度、`下一步` 无底色 + 橙色三角、标题/正文 1px 灰分隔线、表格结论去左边框；只改客户端 CSS，不改注入链路。
- client 视觉层改为增量扫描：MutationObserver 只重扫变更所在的 markdown 容器或新增子树，长会话与流式输出从整页 `querySelectorAll` 降到变更容器；首次加载仍全量扫描。
- 标题图标悬挂缩进：h2/h3 的 `::before` 图标改为悬挂缩进（h2 `padding-left:42px`、h3 `30px`，`text-indent:-30px`；图标自身 `text-indent:0`），长标题换行后续行与首行文字对齐（issue #2 第一部分）。
- 截图：01/06/07/08 换成 0.9.6 真实界面裁图（web profile 渲染），09/10 主题对照按 0.9.6 token 重做（非桌面实机）。

## 0.9.4 — 2026-10-24

- DSH 0.3.0-rc.1 兼容声明：`engines.dsh` 上限从 `<0.3.0-0` 放宽到 `<0.4.0-0`（否则 desktop 0.3.0-rc.1 的装配门禁会挡住本插件）；`dsh.compatibility.dshReleases` 补 `0.2.1-rc.3`、`0.3.0-rc.1` 为 compatible。
- 无功能改动。0.2.1-rc.3 / 0.3.0-rc.1 为**声明性兼容**：插件依赖的 systemPrompt / commands / configForms / plugins.bundle.config 均为宿主稳定服务面，未见破坏性变更公告，未逐项实测；实测后如有差异再适配或收紧。

## 0.9.3 — 2026-10-24

- 配置页主题分段：三个主题选项（DeepSeek / Codex / Anthropic）各带所代表主题的强调色——选项前 7px 圆点标识 + 选中态文字着色，明暗自适应（DeepSeek `#2563EB`/`#60A5FA`、Codex `#10A37F`/`#34D399`、Anthropic `#CC785C`/`#E8A087`，与视觉层三套 token 同源）。样式只作用于 `[data-dsh-structured-config]` 容器内，随配置页 slot 同生命周期注入/撤销。
- 截图：新增第 7 张 `assets/screenshots/11-config-page.png`（插件板块 → dsh-structured 详情页配置区实机截图，0.9.2 效果）；`screenshots.json` 与 README Screenshots 节同步。

## 0.9.2 — 2026-10-24

- 插件详情页配置区：client 注册 `plugins.bundle.config`（键 `dsh-structured`），`theme`/`visual`/`defaultEnabled`/`tailReminder`/`includeSubagents`/`genui` 六字段在 插件板块 → dsh-structured 详情页直接编辑；写入走 configForms 的 `set`（落到 active profile 的 Cordis patch），`writable=false` 时控件只读并提示。
- 背景：宿主不会从 Config schema 自动生成表单——配置页必须由插件自己的浏览器半侧注册（`dsh-client-ui-plugin-manager` slot 合同的 `plugins.bundle.config`/`plugins.row.config`）。0.8.2 引入 Config 起、直到 0.9.1，插件从未注册配置页，所以详情页一直没有设置项；本次按官方伴生包模式（`whileServed` + `slots.inject`）补齐。
- 防御：宿主 describe 未服务本命名空间、`react/jsx-runtime`/`dsh-client-ui-primitives` 缺失时静默不出配置页；配置页注入与主题/视觉联动分开挂 child inject，互不影响；headless/CLI 不加载 client 半区。
- 文档修复：README 安装节三处 `0.7.4.tgz` 过时引用改为通用写法，移除三个「（发布后）」括号，实装实测记录更新为 0.9.1；`.gitignore` 增加 `.v2c/`、`out/`。

## 0.9.1 — 2026-10-23

- 代码/diff 隔离：` ```diff `/`patch` 代码块、`[data-diff]`/`.md-diff`/GenUI diff 区域不套插件的 code/table chrome；diff 行色与宿主渲染保持原样。代码/diff 回复允许代码块或 diff 卡直接作首块，不强制标题卡。
- 设置中心：`theme`、`visual`、`defaultEnabled`、`tailReminder`、`includeSubagents`、`genui` 六个 profile 级 Config 字段，全部 `.volatile()`，带中英双语 description；标准 bundle 详情表单优先，不新增 React 依赖。
- `statusText` 显示主题与视觉层；client 订阅 `configForms` 的 theme/visual 变化；`/structured on|off` 仍只控制按会话提示词。
- 写入 active profile 的 Cordis patch；home patch/CLI overlay 优先，表单 `writable=false` 时不静默成功（README 说明）。`state.json` 仍只存会话提示词开关。
- 未做主题市场/自定义 CSS/按消息主题；未 push/publish/市场 PR。

## 0.9.0 — 2026-10-23

- 主题系统：新增 `theme` Config（deepseek/codex/anthropic，默认 deepseek）与三套明/暗 token；暗色改用宿主 `body[data-ds-dark-theme]`，删除 `[data-theme="dark"]`。
- client 通过 `configForms` 读取 theme，写 `body[data-dsh-structured-theme]`；视觉关闭时移除 style 与 `data-dsh-structured*`；configForms 缺失回落 deepseek/开启。
- 新增 `scripts/theme-contrast.mjs`（3×2 全组 ≥4.5）、`test/theme.test.mjs`；`--ds-code-bg`/`--ds-code-text` 落地；语义状态色改用 `--ds-success/warn/error`。

## 0.8.3 — 2026-10-22

- 提示词优先级加固：首段 markdown 标题卡即使后文使用 `dsh-ui` 也必须存在；`dsh-ui` 只能跟在标题卡与正文之后，不得用其 `title` 充当首卡，不得把结论/判断/风险/下一步做成 dsh-ui 组件；宿主默认要出 UI 时以插件规则为准。
- 尾部提醒同步强调「第一段必须是 markdown 标题卡，组件只能排在标题卡之后、不得充当首卡」。
- 背景：观察到报告型回复把 dsh-ui 当主卡、跳过标题卡；该会话的注入与视觉层均正常，属提示词优先级问题。

## 0.8.2 — 2026-10-22

- 视觉层从“始终开启”改为 profile 级 `visual` 配置（`Config` + `.volatile()`，默认 true）；通过 DSH 插件设置页（bundle 详情表单）切换，不再写共享的 `state.json`。
- `/structured on|off` 保持原义：只控制按会话的提示词注入；视觉层由 `visual` 控制，`/structured status` 会显示两者状态。
- client 通过 `configForms.get('dsh-structured')` 读取 `visual` 并启用/停用视觉层；`configForms` 不可用时保持默认开启，不阻断回复。
- 严格卡片识别：只认完整标签（结论/总结/答案、判断/决策、指标/数据、风险/注意/警告、下一步/行动/待办、验收/通过/完成、重点/关键）；前缀/复合词不染色；普通引用不再自动 lead；statement 仅第一块；GenUI 跳过。
- 新增 `@deepseek-ai/schemastery` peer/dev 依赖；`desktop-check` 允许宿主 schemastery import 并检查 `Config` 导出；版本 0.8.2。

## 0.8.1 — 2026-10-22

- 规则文本从“500 字硬上限”改为清晰度约束：标题即结论、按信息类型选组件、一段一主题、证据优先、短答不套卡、长答不设硬性篇幅上限。
- 表格优先 ≤5 行；信息确实多时用 `dsh-ui` 大表或拆表，不硬砍内容；不为了格式加内容，也不为了字数删信息。
- 同步 README、`docs/METRICS.md`、`docs/CARD-SYSTEM.md` 与测试断言；无运行时截断、无字数统计、无长度预算；不改 client/注入通道。

## 0.7.4 — 2026-10-21

- 发布准备：加入 `assets/screenshots/`（4 张）、`screenshots.json`、README Screenshots 与 npm/市场/GitHub Release 安装说明。
- `npm pack` 排除 `docs/RE-AUDIT-REPORT.md`、`docs/PUBLISH-READY.md` 与 `docs/RELEASE-NOTES-0.7.4.md`；打包内容 34 文件。
- 不声明 `@deepseek-ai/*` peerDependencies：插件只使用 host service，不直接 import 官方包；README 明示 `engines.dsh`/`dsh.compatibility` 是 advisory，`evaluatePluginCompatibility` 的 peer 门禁不生效（P2 风险）。
- 市场 YAML 与 fork/PR 命令放在 `marketplace/`，不提交。

## 0.7.3 — 2026-10-21

- 多段落首卡也识别为 statement：首段 `<strong>` 后带正文不再要求 `<strong>` 独占整段。
- 文档数字对齐 0.7.x：标签 13px、标题 16px、状态列 68px；移除打包文档里对 `FULL-TEST-PROMPT.md` 的引用。

## 0.7.2 — 2026-10-21

- 一页段落（`<p><strong>title</strong><br>body</p>`）也能识别为 statement 卡，不再要求两个 `<p>`。
- 删除 `blockquote[tone="info"]` 对主题 brand 的覆盖；卡片强调色固定为 `#2563eb`（暗色 `#60a5fa`）。
- GenUI 只信 `clientModules` 实时图；不回退可能被继承污染的 profile env。
- 打包文档清除本机绝对路径。

## 0.7.1 — 2026-10-21

- 首卡视觉：无标签标题卡标题 16px/700；模型只写普通 blockquote 时，client 把首段升级为 16.5px/600 的 lead 卡（图标 + 淡色表面 + 4px 强调边）。
- 标题上限放宽到 ≤60 字，避免长结论被迫退化为普通引用；表格仍 ≤5 行，正文 ≤500 字。
- 强调色固定为 `#2563eb`（暗色 `#60a5fa`），不再跟随主题的灰色 brand token。

## 0.7.0 — 2026-10-21

- P0: 首卡改为无标签标题卡（`> **一句标题**`），不再与 `~/.dsh/AGENTS.md` §7 的「No label」冲突；`statement` 卡片由 client 识别。
- P1: `measure-prose` 首屏分类器计入卡片，修复 16.7% 假阴性。
- P1: `state.json` 按 mtime 缓存热更新，外部编辑下一轮生效。
- P1: `/structured` 明确只控制提示词注入；状态文本标注视觉层始终开启。
- P1: 表格单元格 18px 留白、表头 11px/700、三列宽度 24/22/54、状态列 68px。
- P1: GenUI 自动检测优先 `clientModules`，不再被继承的 `DSH_PROFILE_DIR` 污染。
- P1: 标题 ≤24 字、表格 ≤5 行、正文 ≤500 字；可复制内容强制代码块。
- P2: 增加 `.gitignore`、`repository` / `homepage` / `bugs` 元数据，准备 GitHub/npm 发布。

## 0.6.3 — 2026-10-21

- 表格单元格留白与表头字号修正。

## 0.6.2 — 2026-10-21

- 增加「可复制内容用代码块」规则；代码块右上角提供复制按钮。

## 0.6.1 — 2026-10-21

- 卡片标题 16px/700、标签 13px、正文 15.5px；修正表格留白。

## 0.6.0 — 2026-10-21

- 卡片 SVG 线图标、状态列软底、表格 lead、单列状态着色。
