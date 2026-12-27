# dsh-structured 宿主兼容性分析：0.4.0-rc.1

日期：2026-12-27　对象：已发布 `dsh-structured@1.4.8`　分析人：DSH agent

> 本文取代 2026-12-24 基于 0.4.0-alpha.1 的同文件结论；当时针对 alpha.1 的静态记录仍可在 git 历史中查。文中“目标宿主”均指官方 Windows 安装包实测的 `0.4.0-rc.1`；本机当前实际安装的仍是 `0.3.0-rc.5`。
>
> **2026-12-27 更新（1.5.0 适配）**：§0–§8 保留 rc.1 审计当时的原始证据与结论（对象为 `dsh-structured@1.4.8`）；已落地的 1.5.0 清单改动、为何登记 rc.1–rc.5 全系列及最终复跑数字见文末 **§9**。

## 0. 结论摘要

| 宿主 | 当前状态 | 硬门槛 `engines.dsh` | 代码/接口层 | 建议 |
| --- | --- | --- | --- | --- |
| 已安装 `0.3.0-rc.5` | 正常加载；`desktop-check` 30 PASS / 0 FAIL | 通过（按宿主逻辑 `includePrerelease: true`） | 本轮未重跑全量测试；沿用 1.4.8 已发布验收 | 无需改动 |
| 目标 `0.4.0-rc.1` | **原样 1.4.8 被宿主跳过，加载前即失败** | **不通过（阻断）** | 静态核对通过；隔离配置可组装；界面未实跑 | 先改元数据并做 rc.1 冒烟，再登记 `compatible` 发 patch |

一句话：**`dsh-structured@1.4.8` 不能直接用于 `0.4.0-rc.1`；真正的硬阻断是 `package.json` 的 `engines.dsh` 上界 `<0.4.0-0`，不是业务代码。** 最小适配是放宽 `engines.dsh`、登记 `dshReleases`；`schemastery` peer 在 rc.1 上已满足，不需要为 rc.1 改动。完成隔离与真机冒烟前，不应对外宣称 rc.1 已完全兼容。

## 1. 取证基线

### 1.1 插件（真实工程，未改动）

- 名称 / 版本：`dsh-structured@1.4.8`；`package.json` SHA-256 `4F22877B38C17D454B909E3882F98E5515C528A1373FC064BF079E86B21FC891`。
- 发布包 `dsh-structured-1.4.8.tgz`：1,966,470 B，SHA-1 `289b4826ff2f2ab941f9c58d0e734b7ecfbbf7ac`，与 npm `dsh-structured@1.4.8` 的 `dist.shasum` 一致；隔离实验直接解包此发布物。
- 关键清单原文：
  - `package.json:37-45`：`dsh.bundle.patch` = `./cordis.patch.yml`；`dsh.client.platform` = `web`；`inject` = `["@deepseek-ai/dsh-client-ui-settings"]`；`immediately` = `true`。
  - `package.json:48-64`：`dsh.compatibility.dshReleases` 最后一项为 `"0.3.0-rc.5": "compatible"`，**没有 `0.4.0-rc.1`**。
  - `package.json:122-125`：`engines.node` = `>=22`；`engines.dsh` = `>=0.1.7-rc.2 <0.4.0-0`。
  - `package.json:126-128`：`peerDependencies["@deepseek-ai/schemastery"]` = `^3.18.0`。
- 入口：`main` / `exports["."]` = `lib/index.js`；`exports["./client"]` = `lib/client.js`；`files` 含 `cordis.patch.yml`（`package.json:6, 29-34, 67` 起）。

### 1.2 本机已安装宿主（基线）

- Windows 卸载注册表 `DisplayVersion` = `0.3.0-rc.5`；安装目录 `D:\DeepSeek Harness\`。
- `resources\app.asar`：245,020,499 B，mtime 2026-12-25 13:16:28，SHA-256 `2AD269F1DD1999C08095401B7783894B74B3F66EB6ECD62D17E579C6E4A59095`。
- asar 包版本：`@deepseek-ai/dsh-desktop`、`@deepseek-ai/dsh-desktop-runtime`、`@deepseek-ai/dsh` 均 `0.3.0-rc.5`；Cordis `4.2.1`；schemastery `3.20.1`。
- 本机当前运行进程仍是 `D:\DeepSeek Harness\DeepSeek Harness.exe`；没有升级或改动安装物。

### 1.3 目标宿主（0.4.0-rc.1 实物）

- 官方更新通道（2026-12-27 实测）：
  - `https://download.deepseek.com/dsh-desk/feeds/win-x64/stable.yml` → `version: 0.4.0-rc.1`，`releaseDate: '2026-12-26T16:15:14.778Z'`，`stagingPercentage: 100`，安装包大小 313,304,568 B。
  - `develop.yml` 同样指向 `0.4.0-rc.1`（`releaseDate: '2026-12-26T16:25:32.495Z'`）。
  - npm `@deepseek-ai/dsh` dist-tags：`latest=0.3.0-rc.5`、`next=0.4.0-rc.1`、`alpha=0.4.0-alpha.3`。本机 `latest` 尚未切换，但桌面更新 feed 已切到 rc.1。
- 官方安装器 `deepseek-harness-0.4.0-rc.1-win-x64.exe`：313,304,568 B；SHA-512 base64 与 feed 声明一致（`eswAw7EoxHDXS002MVh/NzZAjfIYPGiaDCxJ3ElzQepsGsalbQHPbVnB/dsrl9Q9tGTtXZGaHKFR2yR52FpKVQ==`）；SHA-256 `7C958EACA7F116AF43B3A22CFEFA0F432DBDDCBB7DB39C7AC277CFE906792A24`。
- 解包后的 `app-rc1\resources\app.asar`：248,395,180 B，mtime 2026-12-27 00:14:34，SHA-256 `B641E38981F3DD26B1BC872D364DF14F9958C06F31CDE0DD9C8165CDB5108B29`。
- asar 包版本：`@deepseek-ai/dsh-desktop`、`@deepseek-ai/dsh-desktop-runtime`、`@deepseek-ai/dsh`、`@deepseek-ai/dsh-app-boot` 均 `0.4.0-rc.1`；Cordis `4.3.0`；schemastery `3.21.0`；Electron-as-Node 版本 `24.22.3`。
- `@deepseek-ai/dsh@0.4.0-rc.1` npm 包 docs 只提供到 `v0.4.0-alpha.3` 的 upgrade-guide；rc.1 无单独升级指南条目，因此接口面以 rc.1 asar 实物核对为准，同时复查 alpha.2 / alpha.3 变更清单。

## 2. 项目预检

| 命令 | 退出码 | 结果 |
| --- | --- | --- |
| `node scripts/desktop-check.mjs`（读本机注册表 rc.5） | 0 | **30 PASS / 0 FAIL** |
| `node scripts/desktop-check.mjs --host-version 0.4.0-rc.1` | 1 | **29 PASS / 1 FAIL** |

目标版本唯一 FAIL 项原文：

```text
FAIL   真实宿主版本已登记兼容  — 0.4.0-rc.1 — --host-version
```

归类：**仅元数据未登记**。其余 29 项（bundle patch、files 含 cordis.patch.yml、入口导出、client 模块 id、无自建 ReactDOM、运行时仅 import node: + 宿主 schemastery、Config / inject、无 desktop/profile 分支、状态走 DSH_HOME、Node 版本等）全部通过。该脚本只检查 `dshReleases` 登记，不替代宿主真实的 `engines.dsh` 硬门禁；补 `dshReleases` 前不能称“预检全部通过”。

## 3. semver 实测矩阵

工具：项目外副本 semver `7.8.6`；用例与输出在 `.tmp/compat-041/semver-cases.json`、`.tmp/compat-041/semver-matrix.out.txt`。

| 用例 | 范围原文 / 来源 | 版本 | 默认模式 | `includePrerelease: true` |
| --- | --- | --- | --- | --- |
| 现行 `engines.dsh` vs 已装 rc.5 | `>=0.1.7-rc.2 <0.4.0-0`（`package.json:124`） | 0.3.0-rc.5 | false | **true** |
| 现行 `engines.dsh` vs alpha.1 | 同上 | 0.4.0-alpha.1 | false | **false** |
| 现行 `engines.dsh` vs alpha.3 | 同上 | 0.4.0-alpha.3 | false | **false** |
| 现行 `engines.dsh` vs 目标 rc.1 | 同上 | 0.4.0-rc.1 | false | **false** |
| 现行 `engines.dsh` vs 0.4.0 正式版 | 同上 | 0.4.0 | false | **false** |
| 放宽候选 vs 已装 rc.5 | `>=0.1.7-rc.2 <0.5.0-0`（仅审计临时副本） | 0.3.0-rc.5 | false | **true** |
| 放宽候选 vs alpha.3 | 同上 | 0.4.0-alpha.3 | false | **true** |
| 放宽候选 vs 目标 rc.1 | 同上 | 0.4.0-rc.1 | false | **true** |
| 放宽候选 vs 0.4.0 正式版 | 同上 | 0.4.0 | true | **true** |
| 放宽候选 vs 0.4.1 | 同上 | 0.4.1 | true | **true** |
| 放宽候选 vs 0.5.0-rc.1 | 同上 | 0.5.0-rc.1 | false | **false** |
| peer schemastery vs rc.5 内置 | `^3.18.0`（`package.json:127`） | 3.20.1 | true | true |
| peer schemastery vs alpha.1 内置 | 同上 | 3.20.2-alpha.3 | false | true |
| peer schemastery vs **rc.1 内置** | 同上 | **3.21.0** | **true** | **true** |
| `engines.node` vs rc.1 内置 Node | `>=22`（`package.json:123`） | 24.22.3 | true | true |

解释：

- rc.1 `dsh-app-boot/lib/index.js:1423-1425` 用 `semver.satisfies(runtimeVersion, range, { includePrerelease: true })` 判 `engines.dsh`；现行范围对 rc.1 仍为 **false**，原因是上界 `<0.4.0-0` 把整个 0.4.0 预发布线排除，即使打开 `includePrerelease` 也救不了。
- 放宽候选对 rc.1 只有打开 `includePrerelease` 才为 true（默认模式因下界预发布元组 0.1.7 不等于 0.4.0 而 false）；宿主自身固定打开该选项，所以可过。这是范围语义本身，不是宿主 bug。
- alpha.1 当时暴露的 `schemastery` peer 预发布不匹配，在 rc.1 上已消失：rc.1 内置稳定版 `3.21.0` 满足 `^3.18.0`。**不需要**为 rc.1 改 peer。
- `app-boot` 在存在 `engines.dsh` 时只判它，忽略 `@deepseek-ai/*` peer（`lib/index.js:1448-1458`）；peer 只作元数据/包管理风险。

## 4. 隔离宿主实测

- `DSH_HOME`：`G:\dsh-structured\.tmp\compat-041\home-rc1-test`；profile `compatprobe`，`dsh.profile.bundles` = `["@deepseek-ai/dsh-base", "@deepseek-ai/dsh-web-app", "dsh-structured"]`。
- 宿主可执行文件：`.tmp\compat-041\app-rc1\DeepSeek Harness.exe`；CLI：同一文件 `--expose-internals` 指向 asar 内 `dsh/node_modules/@deepseek-ai/dsh-desktop-host/lib/cli.js`；`ELECTRON_RUN_AS_NODE=1`。
- 先验证 `--version` = `0.4.0-rc.1`。插件原样来自发布 tarball `dsh-structured-1.4.8.tgz`（SHA-1 与 npm 一致），解包到隔离 profile 的 `node_modules\dsh-structured`。

### 4.1 原声明（1.4.8 不变）

```text
dsh: skipping profile bundle "dsh-structured": Error: Plugin dsh-structured@1.4.8 is incompatible with dsh 0.4.0-rc.1: requirements {"engines.dsh":">=0.1.7-rc.2 <0.4.0-0"}. Running it may cause crashes or data loss. Update the plugin or install a plugin version compatible with this dsh runtime. To accept this risk explicitly, grant the exact-version exemption for dsh-structured@1.4.8 on dsh 0.4.0-rc.1 with `dsh plugin allow-version` or the plugin manager, then retry the installation or restart dsh. Exact-version exemption: not active.
```

- 命令：`--profile compatprobe --dump-config`；子进程退出码 0，但**不代表加载成功**。
- 捕获：stdout 51,156 B，stderr 541 B；dump 中 `dsh-structured` 条目数 0。日志：`dump-stock.stdout.txt`、`dump-stock.stderr.txt`。
- 说明：此拦截发生在 `dsh-app-boot` 组装 bundle 阶段、任何插件导出被 import 之前；`dsh-app-boot/lib/index.js:1423-1458, 1480-1483, 2507` 可佐证。改 `lib/` 或 `src/` 代码不能绕过，宿主提示的 `allow-version` 是精确版本豁免（profile 级 `compatibility.json`），只适合临时试跑，不是发布修复。

### 4.2 临时放宽副本对照（仅用于定位门槛）

- 只改隔离 profile 副本 `node_modules\dsh-structured\package.json` 的 `engines.dsh`：`>=0.1.7-rc.2 <0.4.0-0` → `>=0.1.7-rc.2 <0.5.0-0`。
- 重跑同一隔离 rc.1 CLI `--profile compatprobe --dump-config`：退出码 0，stdout 51,359 B，**stderr 0 B**；dump 第 1417-1426 行出现：

```yaml
# == dsh-structured
- id: dsh-structured
  name: dsh-structured
  config:
    defaultEnabled: true
    tailReminder: true
    includeSubagents: false
    genui: auto
    theme: deepseek
    visual: true
```

- 已恢复该副本为原 `package.json` 并再次重跑：stderr 重新出现同一条跳过警告，dump 中无插件条目，stdout 51,156 B / stderr 541 B。日志：`dump-widened.*`、`dump-restored.*`。
- **口径：以上放宽只发生在审计临时副本，仅证明“原声明唯一挡住配置层组装的是 `engines.dsh`”；不代表原声明已兼容，也不代表真实工程已改动。**

## 5. 静态核对矩阵（针对 rc.1 实物）

| 核对项 | 结论 | 插件侧证据 | rc.1 宿主侧证据 |
| --- | --- | --- | --- |
| 包清单与入口 | 静态核对通过 | `package.json:6,29-34,36-46` 的 `main`、`exports`、`dsh.bundle.patch`、`dsh.client` 齐全且值合法 | `dsh-client-modules/lib/index.js:111-124` 的 `parseDshClient` 仍校验并接受 `platform`/`inject`/`immediately`；`:1080-1081` 仍从 `exports["./client"]` 取 bundle；隔离 dump 在放宽后实际展开出 `cordis.patch.yml` 默认配置 |
| 服务端导出与依赖 | 静态/离线导入通过 | `src/index.js:25` 仅额外 import schemastery；`:28-32` 导出 name/inject；`:441` 导出 Config；`:802` apply | rc.1 内置 schemastery `3.21.0`；用该版本在项目外离线 import 1.4.8 的 `lib/index.js` 成功，Config 默认值可构造、非法布尔值被拒绝（`schema-probe.out.txt`）；未在 rc.1 进程中实际 apply |
| `systemPrompt.section` 契约 | 静态核对通过 | `src/index.js:1006-1128` 注册 6 个 section，传 `name`/`order`/`interpolate:false`/`text`（字符串或函数） | `dsh-system-prompt/lib/index.js:505-525` 仍有 `section(section)`；`:337` 仍支持 `interpolate:false` 原样保留；`:406` 仍对函数 `text(context)` 求值；`:526-528` 仍有 `getSectionOrder(name)` |
| 提示词落点 | 静态核对通过（依赖兜底） | `src/index.js:41` `SECTION_ORDER_FALLBACK=9900`；`:904-905` 取不到 `STRUCTURED_OUTPUT` 时回退 | rc.1 `SECTION_ORDERS`（`:231-265`）仍无 `STRUCTURED_OUTPUT`，但 `DELIVERABLE_FILE_REFERENCES=9000`、`HARNESS_SOURCE=10000`；插件内容合同/人格/提醒固定在 10240-10300，宿主最高 section 10200，无重名冲突 |
| `/structured` 命令 | 静态核对通过 | `src/index.js:1133-1163` 注册 name/description/input.hint/handler；`handleCommand` 返回 `kind:'success'|'error'`，从 `invocation.rawInput`、`agent.session.id` 取值 | `dsh-commands/lib/index.js:141-173` `normalizeDefinition` 仍收这些字段；`:176-195` 接受 `success`/`error`；`:371-377` invocation 仍带 `agent`、`rawInput` |
| 会话/子代理识别 | 静态核对通过 | `src/index.js:584-621` 读取 `session.id`、`header.origin`、`delegationDepth`、`parentSession`；`:824-838` 以 `context.signal` 对象身份做同回合缓存 | `dsh-agent/lib/index.js:416-422` `assembleContextFor(agent, signal)` 仍返回 `{agent, session, scope, signal?}`；`dsh-agent-loop/lib/index.js:709-722` `preStep` 仍传 `phase.abort.signal`；`dsh-session/lib/index.js` 仍校验并接受 `origin`（`subagent`/`side`/`rewind`）、`delegationDepth`、`parentSession` |
| 客户端模块协议与导出 | 静态核对通过 | `src/client.js:11-13` 以 `window.__ModuleLoader__.load({id:'dsh-structured',factory(require){...}})` 注册，工厂返回 `{inject:[],apply,...}`（`:5999-6001`）；`:4232-4236` 仅 require `react/jsx-runtime`、`react`、`@deepseek-ai/dsh-client-ui-primitives` | `dsh-web-frontend/dist/assets/index-BhM5BQUM.js:92` 仍定义 `globalThis.__ModuleLoader__`；`dsh-client-ui-react/lib/client.js` 仍 `provides` 映射 `react`、`react/jsx-runtime`、`react-dom`；`dsh-client-ui-primitives/lib/client.js` 的导出表仍含 `exports.Switch`、`exports.SegmentedControl` |
| slots 注册 | 静态核对通过 | `src/client.js:48,83-85` slot 常量；`:114-116` 占位注册 `plugins.bundle.config` key=`dsh-structured`；`:5697-5703` 正式配置卡；`:5748-5758` 侧边栏 `sidebar.panellist` id=`dsh-structured` + `main` key=`dsh-structured`；均走 `slots.inject`/`slots.register` | `dsh-client-ui-slots/src/client/index.ts:135-174,787,948-951` 仍有 `inject` face 与工厂注册；`dsh-client-ui-renderer/src/client/scoped-slots.tsx:194-227` 仍调用 entry.inject 并把 face 折进组件 props；`dsh-client-ui-plugin-manager/lib/client.js:2` 的 `SLOTS` 仍含 `plugins.bundle.config`、`settings.section` 等，`configLedgerSource` 按 `entry.options.key` 记 bundles，详情页仍在 `configured` 时 `renderSlot('plugins.bundle.config',{view:'page'},{entryKey:pkg.name})`；侧边栏包仍向 `sidebar.panellist` 注册 |
| configForms 表单契约 | 静态核对通过 | `src/client.js:6029-6055` 走 `ctx.inject(['configForms'])` + `get('dsh-structured')` 的 `getSnapshot`/`subscribe`；`:6065-6075` 走 `['configForms','slots']` 初始化配置卡；`:5186-5200` face 暴露 `hooks.structuredConfig`、`setField`、`mutateFields`、`readFields`；`:5732` 调 `configForms.describe?.()?.load?.()` | `dsh-client-ui-settings/lib/client.js:2`（单行 bundle）仍有 `ConfigForms` 的 `describe()`/`get(entryId)`/`whileServed()`，`ConfigFormController` 的 `getSnapshot()`/`subscribe(listener)`/`set(field,value)`/`mutate(ops,expectedRevision)`；renderer 的 `runInject` 仍调用 `entry.inject(...)`，`hooks` 被转换为 `useXxx` props |
| DOM 锚点 | 静态核对通过 | `src/client.js:2213-2236` 的 `findFlowScope`、`:2068/4045` 的流式判断、`:2074-2081` 的 `personaEnvelopeSource`、`:3966-4129` 的 markdown/table/code 增强、`:954/982` 的 `body[data-ds-dark-theme]` | rc.1 `dsh-client-ui-primitives/lib/client.js` 含 `_markdown`×71、`md-code-block`×6、`data-code-block-banner`×4、`data-code-block-content`×1、`_heading`×6、`_actions`×2；`dsh-client-ui-chat/lib/client.js` 含 `data-chat-turn`×10、`data-chat-running`×1、`data-streaming`×6、`data-chat-flow-kind`×45、`data-chat-group-part`×7、`data-turn-process`×8、`data-step-process`×11、`data-context-injection-body`×1、`conversation.chat.node`×34，且有 `turn-trigger`/`assistant-step`/`response` 等值；`data-ds-dark-theme` 在 layout×1、theme×8；`data-plugin-config` 在 plugin-manager×4 |
| CSS 变量 | 静态核对通过（带 fallback） | 插件使用 12 个宿主作用域变量：`--dsh-font-family-text`、`--dsh-font-family-code`、`--dsh-content-font-size`、`--dsh-code-font-size`、`--dsw-alias-bg-base`、`--dsw-alias-bg-l1`、`--dsw-alias-bg-l2`、`--dsw-alias-border-l1`、`--dsw-alias-border-l2`、`--dsw-alias-label-primary`、`--dsw-alias-label-secondary`、`--dsw-alias-label-tertiary`；全部以 `var(--host-token, fallback)` 使用 | 12 个名字在 rc.1 asar 中均有命中（`tokens.out.txt`、`tokens-rest.out.txt`）；其中 `--dsw-alias-bg-l1/l2` 在 rc.1 仍非全局主题定义（只在 `dsh-client-ui-sidebar-terminal` 等少量文件出现），但插件使用均带 fallback，不会因缺变量使声明整体失效 |
| peer / Node 依赖 | 静态核对通过 | `package.json:123,127` | rc.1 内置 schemastery `3.21.0` 满足 `^3.18.0`；内置 Node `24.22.3` 满足 `>=22`；app-boot 在有 `engines.dsh` 时忽略 peer |
| 宿主变更面（辅助） | 已核对，非结论 | — | rc.5→rc.1 变化很多：Cordis 4.2.1→4.3.0、schemastery 3.20.1→3.21.0、dsh-client-ui-chat/conversation/primitives/plugin-manager/sidebar/layout 等均有文件变动；alpha.2 的 `--dsh-chat-content-width` / `--dsh-composer-card-max-width` 迁移只影响这两个变量，插件未引用它们；alpha.3 的 LLM map 声明变更与插件无关 |

补充：rc.1 与 rc.5 两个 asar 中 `data-compaction-disclosure`、`assistantContent`（chat 包内）都不存在；这是插件已有的防御性选择器，不是 rc.1 新删的锚点。`STRUCTURED_OUTPUT` 槽位在 rc.1 仍不存在，插件靠 `SECTION_ORDER_FALLBACK=9900` 落在 9000 与 10000 之间；若以后宿主新增该槽位，插件会自动跟随 `getSectionOrder`。

## 6. 证据边界与未验证项

**已验证：**

- 目标宿主 0.4.0-rc.1 安装包来源、哈希、asar 包版本与 CLI 版本。
- 原声明 1.4.8 在隔离 rc.1 被跳过（stderr 原文、dump 无条目、可复现）。
- 仅改 `engines.dsh` 临时副本后，隔离 rc.1 `--dump-config` 能组装出插件默认配置且 stderr 为空。
- 元数据、semver、导出、slots/configForms、DOM 锚点、CSS 变量、peer 的静态/离线核对；rc.1 内置 schemastery 的离线 import 冒烟。

**未验证（不得写成已通过）：**

- 未把 0.4.0-rc.1 安装到真实用户环境，未在 rc.1 真实桌面/Web 界面里加载插件。
- rc.1 客户端界面实际渲染、PersonaMode 卡片渲染、流式态/虚拟列表重挂载、`data-ds-dark-theme` 主题、CSS 变量真实计算值与视觉布局。
- rc.1 下插件详情页配置卡真实挂载、保存/读取/重置、侧边栏入口与 `main` 面板打开、主题/自定义主题切换、`visual:false` 清理、`sidebarEntry:false` 卸载。
- rc.1 下 `/structured on|off|status` 真实命令链路、状态落盘 `state.json`、`style.md` 覆盖、`commands` 缺失时降级。
- 真实多轮对话的 prompt section 注入次数、回合内 reminder 稳定性、子代理/侧车/rewind 会话边界、GenUI 探测路径。
- 从 0.3.0-rc.5 升级到 0.4.0-rc.1 的真实 profile 数据兼容与回退（工作区存储 v3、会话日志新事件等宿主层变更不属本插件，但升级时需另备回退）。

## 7. 最小修复与建议

### 7.1 元数据修复（在确有适配授权后）

文件 `package.json`：

1. 版本：按项目惯例做兼容元数据 patch（当前 1.4.8 → 建议 1.4.9；本次分析未改）。
2. 第 124 行：`"dsh": ">=0.1.7-rc.2 <0.4.0-0"` → `"dsh": ">=0.1.7-rc.2 <0.5.0-0"`。
3. 第 63 行后（`dshReleases`）：在完成 rc.1 真机冒烟并确认后追加 `"0.4.0-rc.1": "compatible"`；不要提前登记未验证的版本。
4. `peerDependencies` 无需改：rc.1 内置 schemastery 3.21.0 已满足 `^3.18.0`。
5. 同步 `CHANGELOG.md`、`ACCEPTANCE.md`、`README.md` / `README.zh.md`（以及发布流程要求的市场模板）；`npm test`、`npm run lint`、`desktop-check`、`npm pack` 基线按既定门禁重跑。

给开发的压缩修复提示（可直接转发）：

> `package.json:124` 的 `engines.dsh` 现为 `>=0.1.7-rc.2 <0.4.0-0`，DSH `0.4.0-rc.1` 在 app-boot 加载前跳过插件并报 `incompatible` / `requirements {"engines.dsh":">=0.1.7-rc.2 <0.4.0-0"}`。复现：用官方 `0.4.0-rc.1` 安装包的隔离 profile 放 `dsh-structured@1.4.8`，跑 `--profile <name> --dump-config`。期望：改为 `>=0.1.7-rc.2 <0.5.0-0`，隔离 rc.1 可组出 `dsh-structured` 条目且无跳过警告；跑 `node scripts/desktop-check.mjs --host-version 0.4.0-rc.1` 当前 29 PASS / 1 FAIL（仅 `dshReleases` 未登记），在 Windows rc.1 真实冒烟通过后补 `package.json:63` 后的 `"0.4.0-rc.1": "compatible"` 并复跑至 30 PASS；同时 bump 版本并同步发布文档。不要为这个拦截改业务代码，也不要把 `schemastery` peer 当作 rc.1 阻断。

### 7.2 rc.1 冒烟清单（尚未执行）

- 用一次性 `DSH_HOME` / 隔离 profile 启动目标 rc.1 桌面或 Web，仅放本地待测插件副本（把 `engines.dsh` 放宽后的副本或待发版本）；先确认启动日志无 `skipping profile bundle`、dump/加载列表出现 `dsh-structured`。
- 打开插件详情页设置卡，确认配置区不再是占位文案；改一项设置保存 → 重开 → 读回；测试 `visual:false` 移除 `dss-*` 样式与属性、`sidebarEntry:false` 关闭侧边栏入口，恢复后复原。
- 新建会话发真实回复：确认开头/卡片/emoji/innerOS 等 PersonaMode 渲染，markdown 标题/表格/代码块/blockquote 被正确装饰且不影响宿主原有交互；检查流式中、工具多 step、虚拟列表滚动后旧消息不重复加卡片或身份头。
- 执行 `/structured off`、`on`、`status`，确认写入 `$DSH_HOME/dsh-structured/state.json`、下一轮提示词随之切换，且无 `system/message` 以上下文外方式追加；检查一轮多 step 只出现一次提醒文本。
- 验证子代理不出现主 agent 的 PersonaMode/emoji，侧车/rewind 会话按预期处理，GenUI 开关路径不误注入 `dsh-ui`；检查渲染进程控制台没有插件 `configDegrade`/slot 错误。
- 冒烟通过后再把 `0.4.0-rc.1: compatible` 写进 `dshReleases`，并在记录里注明验证日期与目标宿主版本；后续 0.4.0 的 rc/正式版或新 alpha 仍应对每个版本重新冒烟。

## 8. 关键证据文件

- 解包与命令行：`.tmp/compat-041/installer-0.4.0-rc.1.exe`、`app-rc1/`、`pkg-rc1/`、`feed-stable.yml`、`run-host.mjs`。
- 原声明阻断：`.tmp/compat-041/dump-stock.stdout.txt`、`dump-stock.stderr.txt`、`dump-restored.stdout.txt`、`dump-restored.stderr.txt`。
- 临时放宽对照：`.tmp/compat-041/dump-widened.stdout.txt`（第 1417-1426 行）、`dump-widened.stderr.txt`、`published-package.json`（只读备份）。
- 基线与预检：`.tmp/compat-041/precheck-installed.txt`、`precheck-target.txt`、`semver-cases.json`、`semver-matrix.out.txt`、`schema-probe.out.txt`。
- 宿主静态证据：`.tmp/compat-041/x/rc1/`（rc.1 关键 `lib`/`src` 抽出物）、`tokens.out.txt`、`tokens-rest.out.txt`、`anchor-matrix.out.txt`、`anchor-matrix2.mjs`、`anchor-values.out.txt`、`ui-react.out.txt`、`host-snippets.out.txt`、`form-snippets.out.txt`。
- rc.1 安装包原地址：`https://download.deepseek.com/dsh-desk/bin/win-x64/stable/deepseek-harness-0.4.0-rc.1-win-x64.exe`；feed：`https://download.deepseek.com/dsh-desk/feeds/win-x64/stable.yml`。

## 9. 1.5.0 适配结果（2026-12-27 更新）

> 本节记录审计之后实际落地的 1.5.0 适配；§1–§8 的原始证据与结论不改写（其中“未验证/冒烟清单”仍是本轮实测边界）。

### 9.1 清单改动（仅元数据）

| 项 | 1.4.8（审计对象） | 1.5.0（本版） |
| --- | --- | --- |
| `version` | `1.4.8` | `1.5.0` |
| `engines.dsh` | `>=0.1.7-rc.2 <0.4.0-0` | `>=0.1.7-rc.2 <0.5.0-0` |
| `engines.node` | `>=22` | `>=22`（不变） |
| `peerDependencies["@deepseek-ai/schemastery"]` | `^3.18.0` | `^3.18.0`（不变） |
| `dshReleases` 0.4.0 线 | 无 | `0.4.0-rc.1` … `0.4.0-rc.5` 五键均 `compatible` |

同版同步：市场模板 tarball → `v1.5.0/dsh-structured-1.5.0.tgz`；README.md / README.zh.md 版本行与兼容段；CHANGELOG / ACCEPTANCE / HANDOFF / MAINTENANCE-LOG / MAINTENANCE；`test/structured.test.mjs` 的 engines 范围断言（旧值硬编码为 `<0.4.0-0`，随 `package.json` 更新为 `<0.5.0-0`）；`test/pack.test.mjs` 基线按发版态重钉。`src/`、`lib/`、CSS、`cordis.patch.yml` 未改。`docs/HOST-COMPAT-0.4.0.md`、`docs/MAINTENANCE*.md` 仍在 `package.json` 的 `files` 排除项中，不入 npm 包。

### 9.2 0.4.0-rc.1–rc.5 登记口径

- Boss 本轮明确要求：1.5.0 直接覆盖 DSH 0.4.0 rc1–rc5 全系列，一次登记全系 `compatible`。
- 发版时实际可得的 0.4.0 线版本只有 **`0.4.0-rc.1`**：npm `@deepseek-ai/dsh` dist-tags `next=0.4.0-rc.1`、`latest=0.3.0-rc.5`、`alpha=0.4.0-alpha.3`；registry `versions` 尚无任何 0.4.0 条目；官方 stable / develop 更新 feed 均指向 `0.4.0-rc.1`；rc.2–rc.5 的官方安装器 URL 与 `npm view` 均 404。本轮没有取得 rc.2–rc.5 的安装包或 npm 包，因此它们**不是逐版实测**，而是**按 Boss 指令预登记，待官方发布后逐版复核实测**；每个版本实际发布后仍应按 §7.2 清单在真实宿主做冒烟，遇回归另开修复版本。
- `0.4.0` 正式版与 `0.4.0-alpha.*` 未登记（不在 Boss 指示的 rc1–rc5 范围内）；§3 中“放宽候选对 0.4.0 正式版 / 0.4.1 默认模式为 true”是范围语义，不等于已声明正式版兼容。
- 旧条目（`0.1.7-rc.2` … `0.3.0-rc.5`，共 15 项）保持原值不变；`dshReleases` 共 20 项。

### 9.3 1.5.0 本轮复跑结果（2026-12-27）

| 检查 | 命令 | 退出码 | 结果 |
| --- | --- | --- | --- |
| 单元/集成测试 | `npm test` | 0 | **236/236 pass**，0 fail / 0 skip；`pretest` 重建后 `lib/` 与 `src/` 无差异（git 无 lib 改动） |
| Lint | `npm run lint` | 0 | **0 errors / 21 warnings**（以 `--max-warnings=21` 通过） |
| 主题对比度 | `npm run theme-contrast` | 0 | **PASS 80 checks** |
| 主题色相 | `node scripts/theme-hue-distance.mjs` | 0 | **PASS 12 hue checks** |
| 桌面预检（本机已安装 rc.5） | `node scripts/desktop-check.mjs` | 0 | **30 PASS / 0 FAIL** |
| 桌面预检（显式 rc.1） | `node scripts/desktop-check.mjs --host-version 0.4.0-rc.1` | 0 | **30 PASS / 0 FAIL**（含「真实宿主版本已登记兼容 — 0.4.0-rc.1」） |
| 桌面预检（显式 rc.5） | `node scripts/desktop-check.mjs --host-version 0.4.0-rc.5` | 0 | **30 PASS / 0 FAIL** |
| 打包 | `npm pack --json --ignore-scripts` | 0 | **70 文件 / 1968679 B / unpacked 3180097 B**；`docs/HOST-COMPAT-0.4.0.md`、`docs/MAINTENANCE*.md`、`.tmp` 未入包 |

`desktop-check --host-version` 只验证清单与登记口径，不等于该版本真实运行通过。

**rc.1 隔离复跑（1.5.0 候选包）**：用官方 `0.4.0-rc.1` 安装包（哈希见 §1.3）的 Electron-as-Node 宿主，`DSH_HOME` 指向本轮新建的隔离目录（不复用、不改动 `.tmp/compat-041` 历史证据），profile 的 `node_modules/dsh-structured` 解包自当前 1.5.0 候选 tarball。命令 `--profile compatprobe --dump-config`：退出码 0，stdout 51,359 B，**stderr 0 B**，dump 第 1417 行出现 `# == dsh-structured` 及默认配置（`defaultEnabled: true` / `tailReminder: true` / `includeSubagents: false` / `genui: auto` / `theme: deepseek` / `visual: true`），全文 0 条 `skipping profile bundle`。与 §4.2 审计期“临时放宽副本”输出一致；区别是本轮来自正式 1.5.0 候选清单。证据：`.tmp/release-1.5.0/impl/dump-150.{stdout,stderr}.txt`、`dump-150.meta.json`。

**结论口径**：1.5.0 声明支持 0.4.0-rc.1~rc.5 区间及总范围 `<0.5.0-0`；已验 rc.1 隔离逻辑（官方桌面安装包 + 隔离/headless 逻辑冒烟 + 静态接口核对），UI/rc2-5 待验证。

**仍属未验证（口径同 §6，不因 1.5.0 而改变）**：未在 0.4.0-rc.1 真实桌面/Web 界面加载插件，未跑 rc.1 的 UI 渲染、设置卡交互、`/structured` 命令链路、侧车/子代理会话或主题切换；rc.2–rc.5 尚未发布、未取得产物、未逐版实测。本轮仅证明：放宽 `engines.dsh` 后 rc.1 宿主能通过加载前门禁并组装配置；静态接口核对（§5）仍针对 1.4.8 源码与 rc.1 实物，而 1.5.0 未改运行代码。

**`style-gate`**：发版轮复跑 `DSH_STRUCTURED_STYLE_GATE=1 node scripts/style-gate.mjs` → **`STYLE_GATE_PASS`**（证据 `artifacts/style-gate/2026-12-27T13-11-14-080Z`，`gate.json` `ok=true` / `failures=[]`，treeHash `ad621736124a55a39453b19ec0c802d54ea9f5c6a836a009e682926a77de589d` 与当前 `src/lib/scripts/test/fixtures` 一致；此前 2026-12-14 旧证据的 STALE 已由本轮新证据取代，本轮无 CSS/布局改动）。
