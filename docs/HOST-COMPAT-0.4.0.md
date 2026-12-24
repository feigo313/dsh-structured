# dsh-structured 宿主兼容性分析：0.3.0-rc.5 与 0.4.0-alpha.1

日期：2026-12-24　对象：dsh-structured 1.4.7　分析人：DSH agent

## 0. 结论摘要

| 宿主 | 当前状态 | 硬门槛 `engines.dsh` | 代码/接口层 | 建议 |
| --- | --- | --- | --- | --- |
| 0.3.0-rc.5（已安装） | 可用，本轮对话已实际加载生效 | 通过 | 通过 | 把 rc.4、rc.5 补进 `dshReleases` 元数据，让 `desktop-check` 转绿 |
| 0.4.0-alpha.1 | **当前被宿主拒绝加载** | **不通过（阻断）** | 静态核对通过；客户端 UI 未实跑 | 先放开版本范围并做隔离冒烟，再登记 `compatible` |

一句话：**rc.5 只是元数据差两行；0.4.0 的真正拦路虎是 `engines.dsh` 的上界 `<0.4.0-0`，插件在导入前就被 app-boot 跳过。**

## 1. 证据来源与方法

- 官方更新通道实测（https://download.deepseek.com/dsh-desk/feeds/win-x64/）：
  - `stable.yml` → 0.3.0-rc.5，2026-12-23T08:50:19Z，stagingPercentage 100
  - `develop.yml` → 0.4.0-alpha.1，2026-12-23T13:37:57Z，stagingPercentage 100
- 下载并解包两份官方 Windows 安装器，提取 `resources/app.asar` 对比：
  - rc.5 `app.asar` 245,020,499 B，sha256 `dcba596dba0a2658307a1565ff0bce2b01303d826e6b8fe52d977cff6eda4e96`
  - 0.4.0-alpha.1 `app.asar` 247,107,978 B，sha256 `a04e4340e28146a6c893922849457fd9122cc4ca430cdff356de010cfadc2f0b`
  - rc.4 基线用本机已升级前的 `D:\DeepSeek Harness\resources\app.asar`（244,857,702 B）
- 同时取 npm `@deepseek-ai/dsh` 的 rc.5 / 0.4.0-alpha.1 两包，核对 `docs/upgrade-guide`、`docs/subsystems`。
- 动态验证：用解包出的 0.4.0-alpha.1 自带 Electron-as-Node 跑其自带 CLI，`DSH_HOME` 指向临时目录 `home-alpha-test`，创建隔离 profile `compatprobe`，只放一份临时插件副本；**未触碰 Boss 的真实 profile / 数据**。
- 复现时本机已升级到 rc.5（实际核到 desktop / desktop-runtime / `@deepseek-ai/dsh` 均为 0.3.0-rc.5）。

## 2. 0.3.0-rc.5：可以放心用，只欠两行登记

### 2.1 实际状态

- `node scripts/desktop-check.mjs`：29 PASS / **1 FAIL**，唯一失败是「真实宿主版本已登记兼容 — 0.3.0-rc.5 — Windows 卸载注册表」。其余结构、入口、依赖、`engines` 全 PASS。
- 本轮对话里系统仍然注入了 dsh-structured 的 persona 提醒，说明 **rc.5 下插件真实加载并参与提示词组装**，不是纸面推断。
- rc.4 → rc.5 差异（按 asar 全量逐文件比对）：488 个条目变化，扣掉各包 `package.json` 版本号后只有 69 个实质文件；DeepSeek 自身仅 11 个包各改 1 个 `lib` 文件，外加桌面壳 `lib/main.js`，集中在 `dsh-tool-pwsh`、`dsh-client-ui-tool`（shell 工具卡片）、`dsh-client-hmr`、`dsh-client-ui-sidebar` 等，其余是第三方依赖小版本。**`dsh-system-prompt`、`dsh-commands`、`dsh-agent-loop`、`dsh-agent`、`dsh-app-boot`、`dsh-client-ui-primitives`、`dsh-client-ui-chat`、`dsh-client-ui-conversation`、`dsh-client-ui-slots`、`dsh-client-ui-settings` 的 `lib` 均与 rc.4 逐字节一致**（rc.5 只重新打了版本号；Cordis 仍是 4.2.1，schemastery 仍是 3.20.1）。
- 结论：rc.5 相对 rc.4 没有新增插件兼容风险。

### 2.2 唯一要改的元数据

`package.json` 的 `dsh.compatibility.dshReleases`（第 48–62 行）止步于 `0.3.0-rc.3`，缺 rc.4、rc.5。宿主**不读**这个字段（在 rc.4、rc.5、alpha.1 三份 asar 的全部代码里搜 `dshReleases` 均为 0 命中），它只服务本仓库的 `desktop-check` 和外部展示口径。实际加载门禁只看 `engines.dsh`。

修复提示（可直接转发开发）：

> 文件：`package.json` 第 61 行附近，`dsh.compatibility.dshReleases`。现状仅到 `"0.3.0-rc.3": "compatible"`。复现：在 rc.5 宿主运行 `node scripts/desktop-check.mjs` → 29 PASS / 1 FAIL「真实宿主版本已登记兼容 — 0.3.0-rc.5」。期望：在 `0.3.0-rc.3` 后补 `"0.3.0-rc.4": "compatible"`、`"0.3.0-rc.5": "compatible"`。验收：rc.5 上运行同命令 30/30 PASS，且不把未验证的 0.4.0 预发布写进 `compatible`。

## 3. 0.4.0-alpha.1：当前会被硬闸拦住

### 3.1 阻断项一：`engines.dsh` 上界拒绝一切 0.4.0 预发布

`package.json` 第 121 行：

```json
"engines": { "dsh": ">=0.1.7-rc.2 <0.4.0-0" }
```

alpha 宿主 `dsh-app-boot` 的判定（`lib/index.js` 第 1423–1431、3039–3040 行；rc.5 同逻辑）：

```js
semver.satisfies(runtimeVersion, range, { includePrerelease: true })
// engines.dsh 存在时只看它，忽略 DSH peer
```

实测：

| 运行时版本 | `includePrerelease: true` 下是否满足现行范围 |
| --- | --- |
| 0.3.0-rc.4 | true |
| 0.3.0-rc.5 | true |
| 0.4.0-alpha.1 | **false** |

原因不是预发布开关，而是上界：`<0.4.0-0` 本身排除所有 0.4.0 系列（`0.4.0-0` 是 0.4.0 预发布里最小的标识，alpha.1 比它大）。**所以这个阻断发生在任何插件代码 import 之前，改客户端/服务端代码都绕不过去。**

动态复现（隔离 profile，真实 alpha CLI）：

- 原样 1.4.7 放进隔离 profile 组成 `dsh.profile.bundles` → `--dump-config` 无 `dsh-structured` 条目，stderr 明确报：
  `dsh: skipping profile bundle "dsh-structured": Error: Plugin dsh-structured@1.4.7 is incompatible with dsh 0.4.0-alpha.1: requirements {"engines.dsh":">=0.1.7-rc.2 <0.4.0-0"}. ...`
- 只在临时副本把 `engines.dsh` 改为 `>=0.1.7-rc.2 <0.5.0-0` → `--dump-config` 出现 `# == dsh-structured` / `- id: dsh-structured` 整段（含 `cordis.patch.yml` 默认配置），说明**门禁是当前唯一挡在加载前的障碍**。
- alpha CLI 自身提示的临时绕过方式是按「精确插件@版本 + 精确运行时」发豁免（`dsh plugin allow-version ... --accept-risk`，落盘在 profile 的 `compatibility.json`）；这适合 Boss 临时试跑，不是发布修复；换版本就失效，且每次启动仍带风险提示。

修复提示（可直接转发开发）：

> 文件：`package.json` 第 119–122 行 `engines.dsh`。现状 `">=0.1.7-rc.2 <0.4.0-0"`。复现：用 DSH 0.4.0-alpha.1 加载 dsh-structured 1.4.7，app-boot 在 import 前跳过 bundle 并报 `incompatible-version` / `engines.dsh`。期望：在确认要支持 0.4 线后改为 `">=0.1.7-rc.2 <0.5.0-0"`（temp 副本已实测：alpha.1 能进入 profile 配置组装；0.5.0-alpha.1 仍被排除）。验收：alpha.1 隔离 profile 能组成 `dsh-structured` 条目；rc.5 上 `engines` 仍为 true；后续 0.4.0 beta/rc/stable 每次都要重新冒烟后再宣称兼容。

### 3.2 阻断项二（打包层，非加载门禁）：schemastery peer 不匹配预发布

- 插件 `peerDependencies["@deepseek-ai/schemastery"] = "^3.18.0"`（第 123–125 行，devDependencies 同）。
- rc.5 宿主带 3.20.1（满足）；alpha.1 带 **3.20.2-alpha.3**，标准 semver 下 `^3.18.0` **不匹配**预发布（不加 `includePrerelease` 为 false）。app-boot 只校验 `engines.dsh`/`@deepseek-ai/dsh*` peer，不会因此拒绝加载，但 pnpm 可能报 unmet peer，发布元数据也失真。
- 建议改为 `"^3.18.0 || ^3.20.2-alpha.3"`：实测对 3.20.1 与 3.20.2-alpha.3 均为 true；等 3.20.2 正式版发布后 `^3.18.0` 自然覆盖，可收回预发布分支。

### 3.3 代码与接口层：静态核对通过（但未在 alpha 上实跑 UI）

| 依赖面 | alpha.1 实况 | 判定 |
| --- | --- | --- |
| 客户端模块协议 | `window.__ModuleLoader__.load({ id, factory })` 不变；宿主自己的非分包 bundle（如 ui-settings）仍用同一格式 | 兼容 |
| `dsh.client` 清单 | alpha 仍解析 `platform` / `inject` / `immediately`；本插件 `platform:'web'`、`inject:['@deepseek-ai/dsh-client-ui-settings']`、`immediately:true` 全部合法 | 兼容 |
| slots | 仍声明 `plugins.bundle.config`（按包名 key）、`sidebar.panellist`、`main`。alpha 插件详情页重构为 UnifiedPluginDetail，但仍用 `plugins.bundle.config` 且传 `{view:'page'}`，账本按 `ctx.slots.entries(name)` 的 `options.key` 判定已配置——本插件 `key:'dsh-structured'` 与包名一致 | 静态兼容，界面布局待目测 |
| configForms | `ctx.configForms.get(entryId)` 返回同一 form（`getSnapshot`/`set`/`mutate`/`subscribe`）；`describe()?.load()` 仍在；README 契约与 rc.5 只差一句 ensure 刷新说明 | 兼容 |
| UI primitives | `require('@deepseek-ai/dsh-client-ui-primitives')` 仍导出 `Switch`、`SegmentedControl`；React hooks 仍可用 | 兼容 |
| `systemPrompt.section` | 参数和求值语义不变；section 变更比对逻辑（`committed.text !== section.text`）逐字节未变 | 兼容 |
| `STRUCTURED_OUTPUT` 锚点 | **alpha 从 `SECTION_ORDERS` 删除了 `STRUCTURED_OUTPUT: 9900`**，`getSectionOrder('STRUCTURED_OUTPUT')` 返回 undefined；本插件兜底恰为 `SECTION_ORDER_FALLBACK = 9900`，落点与旧版相同（在 `DELIVERABLE_FILE_REFERENCES: 9000` 与 `HARNESS_SOURCE: 10000` 之间），其余 section 10240–10300 不变 | 现版本兼容，但兜底已成承重墙，建议加注释/回归断言 |
| 提醒逐回合稳定机制 | alpha `preStep` 仍把 `phase.abort.signal` 传入 `assemble`；`phase.abort` 仍每回合新建；`assembleContextFor(agent, signal)` 仍返回 `{agent, session, scope, signal}` | 假设仍成立（静态） |
| 会话/子代理识别 | `assembleContextFor` 结构同上，`agent.session.id`、`agent.session.header` 仍可用；`isSubagentContext`/`isRootSessionContext` 所读 `origin`/`delegationDepth`/`parentSession` 字段仍存在 | 兼容 |
| GenUI 探测 | `ctx.get('clientModules')` 仍有 `clientPath(id)` 与 `graph()`（alpha 源码 `dsh-client-modules/lib/index.js` 第 908、925 行） | 兼容 |
| Cordis 4.2.2-alpha.3 关联服务键改冒号 | 仅影响 `remote.*`、`connection.authentication`、`uiSession.*` 等关联键；本插件 inject 仅 `systemPrompt` / `slots` / `locale` / `configForms`，客户端无 `ctx.on` 布尔第三参 | 无影响 |
| Markdown / 聊天 DOM 锚点 | `GRA1Wq_markdown`、`GRA1Wq_fenceSeat`、`md-code-block` 在 rc.4/rc.5/alpha 三版一致；`data-streaming`、`data-chat-running`、`data-chat-turn`、`data-chat-flow-kind`、`data-chat-group-part`、`data-turn-process`、`data-step-process`、`data-context-injection-body` 均在 alpha 中命中（`dsh-client-ui-chat`、`ui-primitives` 等） | 静态兼容；alpha UI 改动大，需目测 |
| CSS 变量 | 插件用到的 `--dsw-alias-*`、`--dsh-font-family-*`、`--dsh-content-font-size`、`--dsh-code-font-size` 在 alpha 中仍定义；`--dsw-alias-bg-l1/l2` 在 rc.5 与 alpha 均非全局定义，本插件引用时带 fallback | 兼容 |
| 卸载旧钩子 | alpha 移除了 `agentCarrier`、`parentAgentOptionsForDelegation` 等导出，本插件未使用 | 无影响 |

### 3.4 非插件代码、但升级/回退时会踩的 alpha 破坏性变更

- **工作区存储 v3**：`workspace.json` 升 v3（workspace 拥有 environments），`schedule.json` 也升 v3；alpha 跑过一轮后，**rc.4/rc.5 会以 `version-mismatch` 拒绝读取**，旧版 Web 工作区注册表起不来；会话日志新增 `environment/change` 事件，旧版拒绝打开这类会话。在真 profile 上试 alpha 前必须先备份 `storages/workspace.json`、`storages/schedule.json`（以及 SQLite 库若启用）；否则不能无损回退。
- **辅助模型策略改为默认优先 DeepSeek Flash**（标题/时间线/翻译），涉及会话内容外发与计费归属变化；与本插件无关，但属于「上 0.4.0」需要单独知会 Boss 的行为变化。
- `pi-ai` 1.11 模型目录移除/收缩了 57 个条目与若干容量（主要影响云端 provider 自定义 modelOverrides）；本机若走自定义 provider/Strata，要另查 profile 配置而非本插件。

## 4. 建议的落地顺序

1. **rc.5（现在）**：`package.json` 的 `dshReleases` 补 rc.4、rc.5；重跑 `desktop-check` 30/30 PASS。可按正常纪律发一个 patch（版本号、CHANGELOG、测试）。
2. **面向 0.4.0 的预适配**：`engines.dsh` 放宽到 `>=0.1.7-rc.2 <0.5.0-0`；peer schemastery 增加 `|| ^3.20.2-alpha.3`；`dshReleases` 在完成冒烟前**不要**写 `0.4.0-alpha.1: compatible`。
3. **隔离冒烟（必须做，尚未做）**：用独立 `DSH_HOME` 的 alpha 桌面/Web，只装本地插件副本，验证：
   - 新会话能看到 persona 首块与卡片渲染；一轮多 step 只追加一次提醒 `system/message`；
   - `/structured on|off|status` 可用；
   - 插件详情页配置卡可渲染、可保存（alpha UnifiedPluginDetail 新布局）、侧边栏入口 + main 面板可开、主题/自定义主题切换生效；
   - 关闭视觉层能干净移除 `dss-*` 样式与自建属性；
   - 子代理不出现 persona/emoji（根/子判定）。
4. **登记**：冒烟通过后把 `"0.4.0-alpha.1": "compatible"` 补进 `dshReleases` 并在 CHANGELOG 记录；后续 alpha.2/beta/rc 每次重新核对（预发布间也可能删接口）。

## 5. 关键证据文件位置

- 解包/对比产物：`.tmp/compat-040/`（`app-rc5/`、`app-a1/`、`x/` 抽出的关键 lib、`diff-rc4-rc5.json`、`diff-rc5-a1.json`、`compare.out`）
- alpha 隔离 profile：`.tmp/compat-040/home-alpha-test/profiles/compatprobe`（内为救急用的临时插件副本；原版插件副本已恢复原 `engines`）
- 判定脚本：`.tmp/rc4-compat/semver-next-probe.mjs`；app-boot 门禁见 `.tmp/compat-040/x/a1/dsh-app-boot/lib/index.js:1398-1473,3039-3040`
- 升级指南原文：`.tmp/compat-040/pkg-a1/package/docs/upgrade-guide/v0.4.0-alpha.1/`
