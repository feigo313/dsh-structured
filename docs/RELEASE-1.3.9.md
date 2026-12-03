# 1.3.9 — 内心OS 加粗提色（13px/600/ink）＋ 用户自建说话风格预设 ＋ 原生确认框换 DSH 弹层

日期：2026-12-03　基线：1.3.8　宿主目标：DSH Desktop / Cordis 4.1.0　类型：样式补丁 + 功能（minor）

> 版本说明：本轮原本分成 1.3.9（内心OS 可读性）与 1.4.0（用户自建预设）两个号。Boss 判定版本号推进过快——「首先 你的版本号上的太快了 1.3.9就行了」——因此两批改动合并为**一个 1.3.9**，**1.4.0 作废**，不作为发布号存在。

## 为什么发这一版

三件独立的事，都来自 Boss 的实际使用反馈：

1. **内心OS 太小太淡**（原话）：「反应几个使用中的问题 这个内心os 字体太小了 而且色彩有点淡 看不太出来 可以适当明显一些」。1.3.3 已把 `.dss-persona-suffix` 从 12px / `--dss-ink-3` 提到约 13px / `--dss-ink-2`，但仍低于"日常可读"的直觉线。
2. **自定义风格存不下来**（原话）：「不是 我的意思是用户可以自己自定义风格之后进行保存」。此前设置页的 10 条「风格预设」是硬编码常量，用户手写「说话方式」之后没有任何办法把它存下来。
3. **原生 `window.confirm` 弹窗样式突兀**：删除预设等确认点走宿主原生弹窗，与设置页视觉不一致；本轮全部换成 DSH 风格内联弹层。

## 变更一：内心OS 可读性（字号不动，加粗 + 提色）

**定稿口径（Boss 2026-12-03）：字号保持 13px，不做 14px calc；用 `font-weight:600` 加粗 + 最深正文色 `--dss-ink` 提升视觉重量。**

| 文件 | 改动 |
| --- | --- |
| `src/client.js:1162` | 真实聊天 `CSS` 的 `.dss-scope .dss-persona-suffix`：`--dss-ink-2` → `--dss-ink`；`calc(var(--dss-code-size) * 13 / 12.5)` → **13px 绝对字号**（不再随宿主代码字号缩水）；新增 `font-weight:600` |
| `src/client.js:1732` | 设置页预览 `CONFIG_CSS` 的同一条规则，取值与活样式完全一致 |
| `test/style-browser.test.mjs:33` | 静态门禁改名为「1.3.9 内心OS」，锁 `--dss-ink` + `font:13px/1.6` 绝对字号 + `font-weight:600`，拒绝 `calc(--dss-code-size)` / `--dss-ink-2` / `--dss-ink-3`，并要求预览与活样式两份规则都存在 |
| `scripts/style-gate.mjs:266` | 真浏览器门新增 `persona.suffixWeight` 期望 `600`（`suffixSize` 维持 `13px`），并打印 `MEASURED` 实测行 |

### 样式取值与对比度

`13px` 为绝对字号，与 1.3.3 的理论字号一致、不再随宿主 `--dss-code-size` 缩水；可读性由最深正文色承载：

| 主题 | 颜色 token | 实际色值 | 背景 | 对比度 |
| --- | --- | --- | --- | --- |
| 浅色（deepseek / codex / anthropic） | `--dss-ink` | `#101828` | `#FFFFFF`（paper） | **17.75:1** |
| 深色（deepseek / codex / anthropic） | `--dss-ink` | `#E6E9EF` | `#242629`（paper） | **12.47:1** |
| `dsh` 中性浅色 | `--dss-ink` | `#171717` | `#FFFFFF` | **17.93:1** |
| `dsh` 中性深色 | `--dss-ink` | `#EDEDED` | `#1F1F1F` | **14.08:1** |

四组全部远超 AAA 7:1。形态：保留原有 `padding-top:8px` + `border-top:1px dotted var(--dss-line-strong)` 分隔线；**不**加斜体（该行以中文为主，合成斜体反而降低可读性）、**不**加背景块、**不**用 opacity（会重新变淡）。

## 变更二：用户自建说话风格预设（保存 / 切回 / 删除）

| 文件 | 改动 |
| --- | --- |
| `src/index.js:386` | persona Schema 新增 `personaPresets`（string，默认空串），描述写明用途与「空串 = 未保存任何预设」；`lib/index.js:388` 同步 |
| `src/client.js:724` | 新增 `PRESET_MAX(20)` 等常量与 `parsePresets / serializePresets / nextPresetId / presetLabelOf / presetSampleOf / presetOsOf` 序列化族：非法 JSON / 空串一律当空列表，老配置不迁移 |
| `src/client.js:766` `findStylePreset` | 先查内置 10 条，再按 style 全等查用户预设，命中返回带 `kind:'user'` 的条目 |
| `src/client.js:4540` 附近 | 保存走原子批量写（`mutateFields`）+ revision+1 + 读回校验 + 逆序回滚；拒绝空文本、与内置/已有预设完全相同的文本、超过 20 条；单条 style ≤1200 字、label ≤40 字 |
| `src/client.js:4270` 起 | `PersonaEditor` 接线预设 state；chips 行：内置 10 条 + 用户预设（虚线边框）+ 删除 ×（二次确认）+ 「＋ 保存为预设」命名浮层；点 chip 前走 `confirmDirty` |
| `src/client.js` `CONFIG_CSS` | 新增 `.dss-chip-user / .dss-chip-del / .dss-preset-save / .dss-preset-pop` 等规则（只用既有 token） |
| `src/client.js` | 修 bug A：自定义风格的内心OS 与示例不再回落 `STYLE_PRESETS[0]`，改显「跟随当前自定义风格」 |
| `src/client.js` | 修 bug B：dirty 且文本不同时点 chip 先确认，不再静默覆盖 |
| `test/persona-ui.test.mjs:2364-2510` | 新增 8 条预设测试（保存 / 拒绝 / 上限 / 回填高亮 / 删除 / 批量写 / dirty 保持 / 旧宿主兼容），内置 chip 断言改为「内置 chip 数 === 10」 |
| `README.md:110` / `README.zh.md:110` | 「人格 / 语气风格」分区补上自定义预设说明与上限规则；版本行 `README.md:331` / `README.zh.md:331` → 1.3.9 |

### `personaPresets` 序列化契约

```json
[{"id":"u1","label":"冷静复盘","style":"冷静克制：先给数字，再给判断。","os":""}]
```

| 项 | 约束 |
| --- | --- |
| 顶层 | 紧凑 JSON 数组；空串表示「一条都没有」 |
| `id` | `u1` / `u2`… 短串，删除后复用最小空位 |
| `label` | ≤40 字；空则回退 style 前 12 字 |
| `style` | 非空，≤1200 字（与 textarea 上限一致） |
| `os` | 示例文案，可为空串 |
| 条数 | ≤20 |
| 容错 | 非法 JSON / 非数组 / 条目缺字段 → 当作空列表，不抛错、不阻断设置页 |

### 为什么用独立字段而不是塞进 tone@1

`tone@1` 的字段白名单恰好 7 个（`schema / prefix / style / suffix / skipIn / userName / selfName`），多一个 preset id 会被判「未知字段」拒绝保存。`personaPresets` 独立成字段、默认空串，老配置升级不迁移、不报错；旧宿主没有该字段时不渲染预设控件，行为与此前版本一致（`test/persona-ui.test.mjs:2489`）。

## 变更三：原生确认框换 DSH 风格内联弹层

| 文件 | 改动 |
| --- | --- |
| `src/client.js:622` | 新增 `createDssModalConfirm(react, jsx, t)`：`.dss-modal-overlay / .dss-modal-card / .dss-modal-title / .dss-modal-body / .dss-modal-actions` 弹层，返回 `Promise<boolean>`；Enter 确认、Escape / 点遮罩取消、焦点圈定并在关闭后还原；样式全部走 `.dss-scope` 的 `--dss-*` 变量（深浅色自适应） |
| `src/client.js:4270` | `PersonaEditor` 渲染作用域内接线（helper 依赖 React hooks，必须在渲染树内调用） |
| `locale/en.json` / `locale/zh.json` | 新增 `modal.title / modal.confirm / modal.cancel` 三条弹层文案（确认操作 / 确定 / 取消） |
| `src/client.js` / `lib/client.js` | 全部确认点改走 `dssModalConfirm`；裸 `confirm( / alert( / prompt(` 清零（仅 helper 内部保留 `window.confirm` 兜底，无 DOM 宿主时使用） |
| `test/persona-ui.test.mjs:2526` | 静态断言：源码不再含裸 `confirm( / alert( / prompt(` 调用 |
| `test/persona-ui.test.mjs:2542-2573` | 弹层语义测试：确认 / 取消 / Escape / 点遮罩 / Enter / 焦点还原 |
| `test/persona-ui.test.mjs:380` | tabGuard dirty 确认改走内联弹层 |

## 全量变更清单

| 文件 | 改动 |
| --- | --- |
| `package.json` | 版本 `1.3.8` → `1.3.9`（两批改动合并，**1.4.0 号作废**） |
| `CHANGELOG.md` | 一条 1.3.9 中英双语条目，涵盖内心OS / 自定义预设 / 弹层（英文在前） |
| `README.md` / `README.zh.md` | 自定义预设分区（:110）+ 包版本行（:331）→ 1.3.9 |
| `lib/index.js` / `lib/client.js` | 由 `node scripts/build.mjs` 从 `src/` 重建，非手改 |
| `test/pack.test.mjs:28` | PINNED 基线更新为 1,915,955 / 3,021,326（±16 KB 容差不变；注释记录 1.3.9 前半 1,908,598 / 2,995,695、1.3.8 1,895,050 / 2,938,343） |
| `docs/RELEASE-1.3.9.md` | 本文件（原 `docs/RELEASE-1.4.0.md` 已并入并删除） |

未改：`tone@1` 的 7 字段白名单、persona 内容合同、innerOs 30 字限制、`src/index.js` 的提示词规则。

## 验证

| 项 | 结果 |
| --- | --- |
| `node scripts/build.mjs` | exit 0；`lib/index.js` 42,116 B / `lib/client.js` 327,169 B |
| `npm test` | **190 pass / 0 fail**（190/190） |
| `DSH_STRUCTURED_STYLE_GATE=1 node scripts/style-gate.mjs` | **STYLE_GATE_PASS**（证据 `artifacts/style-gate/2026-12-03T13-41-03-356Z`；`MEASURED persona.suffixSize=13px suffixWeight=600 bodySize=13.5px codeSizeValue=12.5px`；`gate.json ok=true failures=[]`） |
| `npm pack --json --ignore-scripts` | 64 文件 / 1,916,782 B / unpacked 3,023,542 B（在 PINNED ±16 KB 容差内） |
| `lib/` 同步 | `personaPresets` / `dss-chip-user` / `parsePresets` / `createDssModalConfirm` 在 `lib/client.js` 与 `src/client.js` 命中一致 |
| 静态门禁 | 遍历全部 `.dss-scope .dss-persona-suffix` 规则，锁 ink + 13px 绝对字号 + 600 |
| 老配置兼容 | `personaPresets` 缺失 / 空串时 chip 总数仍为 10；旧宿主不渲染预设控件 |
| Desktop 副本 | 仓库 `lib/client.js` 与 desktop profile 安装副本 SHA-256 一致（见 `.tools/release-139/accept-report.md`） |

## 发布状态

独立验收 accept-139-final verdict=pass（报告 `.tools/release-139/accept-report.md`，本文件在其备注中被点名刷新，旧稿「14px calc + 186/186」口径已按最终实现改写）。2026-12-03 Boss 明确同意三端发布（GitHub main+tag+Release、npm publish、插件市场 PR）；发布动作按 `docs/MAINTENANCE.md` §12.2 顺序执行，执行回执记录于 `.tools/release-139/release-execution.md`。
