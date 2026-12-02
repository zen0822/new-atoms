# new-atoms

Atoms Demo：用一句话说想要的应用，在工作区里看到预览与代码，再用一句话改一处。额外能力是**划词追问**——把对话里的原文钉进下一次提问。

| 项 | 链接 |
| --- | --- |
| 在线访问 | <https://atoms.redvolution.top> （脚手架；业务主路径随 0001+） |
| 本仓库 | <https://github.com/zen0822/new-atoms> |

打开即可用，无需注册。

---

## 1. 背景

### 1.1 Atoms 要解决什么

[Atoms](https://atoms.dev/) 把「用自然语言生成可交互应用」收成一圈工作流：说出想要什么 → 在预览里看第一版 → 用对话继续改 →（完整产品才到）发布与更新。帮助中心 [Quick Start](https://help.atoms.dev/en/articles/12129545-quick-start) 写明：不必先学完每个智能体与模式，核心就是这条循环。

### 1.2 这次笔试截哪一段

笔试约 6–8 小时，只做 **说 → 看 → 再改**。发布独立站、自定义域名、多智能体、可视化编辑、Cloud、登录与第三方集成不做。帮助中心用来对齐主路径和延展该长什么样。

### 1.3 额外加什么、为什么

**划词追问。** 和智能体改一个应用时，对话很快变长，最费时间的是指代（「上面那个」「第三段的按钮」）。在单条消息里划中原文，下一次提问带着这段引用，回答与文件修改都对准它。这对应帮助中心里「把具体上下文放进 Chat」一类能力（选中预览元素、`#` 引用文件）；本 Demo 先落在对话原文上。

### 1.4 名词解释

后文会出现一些缩写与工程用语，含义如下。

| 词 | 含义 |
| --- | --- |
| **AC** | Acceptance Criteria，验收条件：这条需求怎样算做完、可勾选核对 |
| **req / spec-id** | 一条可独立开工的需求；目录名如 `atoms-0001-…`，通常与 git 分支名一致 |
| **T-xxx** | `plan.md` 里的实现任务编号（先列做什么，再写码） |
| **verify** | 按本条 req 的 `command` 做验收（不另编一套复现步骤） |
| **`.specs`** | 仓库内放规划与需求文档的目录（`planning/`、`req/` 等） |
| **代理** | 按仓库文档写代码、跑测的 AI 助手；范围由人与 AC 约束 |
| **技能（skill）** | 事先写好的代理工作流说明（如按 AC 落地、按 `command` 验收、收尾） |
| **单测** | 针对函数/接口的自动化测试，不打开完整浏览器 |
| **端测** | 端到端：用浏览器（或同等工具）走页面主路径 |
| **冒烟** | 部署后快速点一遍主路径，确认没挂 |
| **CI** | 持续集成：推送后自动跑测试；常与合并、部署衔接 |
| **mock** | 用可控假服务代替真实依赖；本 Demo 主要假「大模型出站」 |
| **FE / API** | 前端需求 / 接口与服务端需求 |
| **Harness** | 夹在产品 API 与大模型出站之间的薄编排壳（对齐 baize/xiezhi 思路的自研极简版）：统一 create/send 双出站（chat/files）、引用上下文拼装；`get` 只读库不重放。本 Demo **不做**额度 assert/settle |
| **SSR** | 服务端渲染：首屏 HTML 在服务端生成，相对纯浏览器渲染更利首屏与安全边界 |
| **Rush** | 单仓多包的安装与编排工具（本仓：`client` / `components` / `server`） |
| **tRPC / Prisma** | 端到端类型化 API；TypeScript 向的数据库访问与迁移 |
| **Secrets** | CI/服务器上的密钥配置，不进公开仓库 |

---

## 2. 目标

### 2.1 主路径与范围

**主路径**

1. 首页输入一句话 → 进入工作区
2. 左边对话，右边可在「代码 / 预览」间切换
3. 再发一句 → 预览与代码随之变化
4. 刷新同一链接 → 对话与文件仍在
5. 划词 → 出现「追问这段」→ 发出后可见引用，回复与文件对准引用
6. 全程无登录

**本次不涉及**

- Team Mode、八个角色、计划审批、消息排队、中途停止、版本回滚
- 预览点选元素、主题系统、可写代码编辑器、打包下载
- 把生成页面再 Publish 成另一个公网地址、自定义域名与证书
- 登录、Atoms Cloud、密钥管理、GitHub / Supabase 等集成、SEO / 投放、积分账单

### 2.2 验收口径

与 `.specs` 各 req 的 AC / `tests.md` command 对齐。

| 验收项 | 对应能力 | 线上怎么点 |
| --- | --- | --- |
| 开项目 | 首页开项目 | 首页输入非空提示并提交，进入 `/p/:id` |
| 工作区布局 | 对话 + 代码/预览 | 左见首轮对话，右可切页签 |
| 再改一处 | 第二句驱动变化 | 再发一句，预览与代码更新 |
| 刷新仍在 | 对话与文件保留 | 硬刷新后对话与页面仍在 |
| 划词 | 划词追问 | 划中助手/用户消息原文 →「追问这段」→ 发送后引用可见 |
| 免登录 | 打开即用 | 无注册墙 |

### 2.3 交付产物

甲方对接清单：交什么、在哪拿。位置随部署回填；未就绪时写「待部署 / 待跑通」。

| 产物 | 说明 | 位置 |
| --- | --- | --- |
| 可测 Demo | 免登录走通 §2.1 主路径 | README 顶栏「在线访问」 |
| 源码 | 公开仓库 | <https://github.com/zen0822/new-atoms> |
| 说明文档 | 背景、主路径、验收、实现与部署约定 | 本 README |
| 自测记录 | 按 §2.2 点通的结果；各 req `tests.md` / CI 绿 | Actions 与各 req 通过记录 |

---

## 3. 实现思路

### 3.1 总策略

整体节奏：先拆分需求 → 做技术选型 → 落清每条需求边界（AC / 不做）→ 通过 skill 执行代理策略落地 → 单测与端测循环把关 → 每条 req 收尾时再谈合并与部署。不跳步：没有边界不写码，没有验证不合并。

#### 3.1.1 需求怎么摆

想法、排期和「这一条怎么做/怎么验」混在一起时，代理和人都容易把未定范围当成已定、把聊天当验收。所以规划与单条需求分开摆：总表只管有没有立项、进哪一版；真正开干只读一条 `req/` 目录，验收条件与可跑命令写在同目录里，和代码分支一一对应。

均在 `.specs/` 下：

- `planning/todo.md` — 未定想法
- `planning/tasks.md` — 已定需求总表
- `planning/roadmap.md` — 本版挑哪些、里程碑完成标准
- `req/<spec-id>/` — 单条需求（如 `atoms-0001-…`）；分支名对齐 spec-id
  - `requirements.md`：验收条件（AC）
  - `plan.md`：实现任务（T-xxx）
  - `tests.md`：带 `command` 的测试（验收只跑这些）

据此保证：未定不进总表；开干有唯一目录；测什么在开工前就写死，不靠事后回忆。

#### 3.1.2 怎么管代理

代理没有产品记忆，单靠「聊完就写」容易越界、难复验。所以用五层叠加约束：里层能自动拦的拦掉，外层用文字定范围，最后人拍板——不是五套平行流程，而是同一条需求从写到上线都要过的闸。

- **代码库**：模型与接口形状先定死，明显不合法的状态写不进去
- **静态检查**：类型、lint、单测、CI，拦住一批低级错
- **验证**：本条 `tests.md` 的 `command` + 主路径冒烟；合入看验证物，不只看 diff
- **文字**：仓库规则 + AC，决定落点和范围（主力；代理开干前先读这些）
- **人审**：没说不提交；「可以合了」才收尾

据此保证三件事：

- **可测试**：每条需求开工时就有可跑的 `command`，不是写完再补故事
- **可信任**：业务走真库与真 API；第三方模型可 mock，但验收不拿夹具冒充交付
- **可发布**：CI 绿才部署；部署后按 §2.2 冒烟，结果进 §2.3 自测；密钥不进仓

#### 3.1.3 落地顺序

- 先打通「开项目 → 工作区见首轮」
- 再加「再发一句」「划词追问」
- 交什么见 §2.3；不做见 §2.1
- CI / 部署：**PR** 跑 `.github/workflows/test.yml`（server 单测 + client 端测）；**合入 `main` 后**由 `deploy-atoms` 部署到 VPS 容器 `atoms`（:3010，入 `kun_net`）；对外 **<https://atoms.redvolution.top>**
- MySQL 复用平台已有实例，库名 `atoms`（不新拉 MySQL 镜像）；migrate 与业务 API 见 0001+
- 密钥进 Secrets / 服务器 env，不进仓；§2.3 四行齐才算整包交付

### 3.2 需求怎么进代码

按 §3.1.1 开条后：

- 故事 A–D 定顺序 → 每个故事再拆 API / FE req（见 §4）
- 落码只动本 req 的 AC；verify 只跑该条 `command`；合入前勾 AC、更新 tasks
- API：单测 create / get / send / quote 落库；大模型基地址指 mock
- FE：端测主路径；API 未就绪可开契约 mock，合进演示前改打真 API
- 合入标准：本条 AC 勾完、`command` 全绿、不打断已合入的主路径演示

### 3.3 大模型 Agent Harness

夹在业务 API（`create` / `send`）与大模型出站之间，对齐 baize（xiezhi agent）思路的 **极简自研实现**（`server/src/harness`）。产品过程与模型 HTTP 解耦。

当前阶段只保「说 → 看 → 再改」与划词主路径，**刻意不做**完整 agent 环（多步工具、策略编排）以及安全、额度、配额等治理能力——不是忽略，而是按演示与交付节奏做的取舍；后续有硬需求再加。

**怎么运作**

1. **统一回合**：create / send 都经 harness 出站，不在 router 里直接打模型
2. **双出站**：仅 `chat` → `files` 两个 HTTP（`LLM_BASE_URL`，可指 mock）；mock 只假模型，不假 MySQL
3. **引用拼装**：send 带 `quote` 时，harness 入参侧把「引用原文 + 问题」折进 chat，并把 `quote` 带给 files
4. **读不重放**：`get` 只读库，**永不**进 harness / 出站

**解决什么**

| 问题 | 做法 |
| --- | --- |
| 模型出口散落 | 只允许 harness 调 chat/files |
| 划词上下文丢/乱 | quote 拼装固定在 harness 回合入参 |
| 刷新重复烧模型 | get 只读；真库为会话真源 |
| 上游可换 | 换 `LLM_BASE_URL`；业务库与 tRPC 不变 |

业务 API 与 MySQL 走真链路。FE 契约 mock 仅并行/CI；线上关。持久化验收看库，不看夹具。模型失败时，已写入的用户消息仍可查或可提示重试。

---

## 4. 任务拆解

先按用户旅程拆成故事 A–D，再把每个故事拆成可短周期合入的 **API / FE** req。只保「说 → 看 → 再改」和划词；一次发送固定单管道，不做流式、不做并行多 agent。

| 故事 | Spec |
| --- | --- |
| A–D | `planning/tasks.md` 主题；AC 按故事归组 |
| 各 API / FE req | `.specs/req/<spec-id>/`（requirements / plan / tests） |
| §2.2 验收口径 | 各 req AC 合计覆盖；完成度以 §2.1 主路径为准 |
| §2.3 交付产物 | Demo 链接、仓库、README、自测记录 |

req 序号自 `atoms-0000`（仓脚手架）起；规格在 `.specs/req/`（`project.get` 并入 0001，无 0003）。

### 故事 A — 一句话开项目

**对应验收**：§2.1 主路径 1；§2.2「开项目」

| 层 | 做什么 |
| --- | --- |
| UI | 首页居中输入；空内容不可提交；成功后进入 `/p/:id` |
| API | `project.create({ prompt })` |
| 数据 | **真 MySQL** 事务内：Project → 用户 Message → 助手 Message → upsert `index.html` |
| 模型 | 出站 mock：`POST /v1/chat/completions` 再 `POST /v1/files`（files 为空） |
| 边界 | 无登录；首页不做历史项目列表 |

**落地 req**

| spec-id | 类型 | 交付 |
| --- | --- | --- |
| `atoms-0001-project-create-api` | API | Prisma 真库、`create`+`get`、编排两 LLM mock |
| `atoms-0002-home-create-fe` | FE | 首页提交 → 调 create → 跳转；并行期可开 FE 契约 mock |

### 故事 B — 工作区看见结果

**对应验收**：§2.1 主路径 2；§2.2「工作区布局」

| 层 | 做什么 |
| --- | --- |
| UI | `/p/[projectId]`：左对话，右「代码 \| 预览」；预览用 iframe `srcDoc` |
| API | `project.get({ id })`（并入 0001） |
| 数据 | **真库**只读 messages + files |
| 模型 | 不调用 |
| 边界 | 代码只读；不做预览点选 / 设备切换 |

**落地 req**

| spec-id | 类型 | 交付 |
| --- | --- | --- |
| `atoms-0001-project-create-api` | API | get：按 id 返回整包；无项目则 NOT_FOUND |
| `atoms-0004-workspace-shell-fe` | FE | 左右栏壳；可先 fixture，再接真 get |

### 故事 C — 再改一处

**对应验收**：§2.1 主路径 3–4；§2.2「再改一处」「刷新仍在」

| 层 | 做什么 |
| --- | --- |
| UI | Composer 发送 → 刷新对话与预览 |
| API | `message.send({ projectId, content })`，复用 create 同一管道 |
| 数据 | **真库**追加消息 + upsert 文件；刷新只 `get`，不重放模型 |
| 模型 | 出站 mock：chat 带上下文；files 带当前文件 + 新 instruction |
| 边界 | 无排队、无停止、无版本卡 |

**落地 req**

| spec-id | 类型 | 交付 |
| --- | --- | --- |
| `atoms-0005-message-send-api` | API | `send` + MySQL 持久化验收；LLM 走 mock |
| `atoms-0006-workspace-send-fe` | FE | 工作区发送与结果刷新；合入前可契约 mock |

### 故事 D — 划词追问

**对应验收**：§2.1 主路径 5；§2.2「划词」

| 层 | 做什么 |
| --- | --- |
| UI | 选区须落在单条 `data-message-id` 内 →「追问这段」→ Composer 引用条 |
| API | `message.send` 增加可选 `quote: { messageId, text }` |
| 数据 | **真库**用户 Message 存 `quote` JSON |
| 模型 | 出站 mock：chat 先原文再问题；files 优先改命中片段 |
| 边界 | 不做代码区划词、不做预览点选（展望同构扩展） |

**落地 req**

| spec-id | 类型 | 交付 |
| --- | --- | --- |
| `atoms-0007-message-quote-api` | API | quote 入参、落库、两 LLM mock 带引用 |
| `atoms-0008-quote-ask-fe` | FE | 划词浮层、引用条、气泡展示 quote |

### 故事 → req 总表

| 故事 | API req | FE req |
| --- | --- | --- |
| 脚手架 | `atoms-0000-repo-scaffold`（Rush 三包壳） | — |
| A 开项目 | `atoms-0001-project-create-api` | `atoms-0002-home-create-fe` |
| B 工作区 | get 并入 0001 | `atoms-0004-workspace-shell-fe` |
| C 再改 | `atoms-0005-message-send-api` | `atoms-0006-workspace-send-fe` |
| D 划词 | `atoms-0007-message-quote-api` | `atoms-0008-quote-ask-fe` |

### 主架构与一次发送

```text
浏览器
  └─ Next（client，基础 UI 来自 components）
        ├─ /                 HomePrompt → project.create
        └─ /p/[projectId]    Workspace → project.get / message.send
              │
              └─ tRPC ── server（projectService）
                            ├─ Prisma → MySQL
                            │     Project 1—* Message
                            │     Project 1—* ProjectFile
                            └─ LLM client（LLM_BASE_URL）
                                  ├─ POST /v1/chat/completions
                                  └─ POST /v1/files
```

一次发送（故事 A / C / D 的 API 共用）：

1. 写用户 `Message`（D 时带 `quote`）
2. `chat/completions` → 写助手 `Message`
3. `files` → 按 `projectId + path` upsert
4. 返回整包 Project → UI 刷新

### 建议排期（可并行）

1. `0004` FE 壳（fixture）∥ `0001` API create（含 get）
2. `0002` FE 接 create
3. `0005` API send → `0006` FE send
4. `0007` API quote → `0008` FE 划词
5. 各 req verify → 更新同一域名部署 → 冒烟

M1 将上述 req 全部勾成已交付后，§2.1 主路径才算收齐。

---

## 5. 技术选型

| 决策点 | 方案 A | 方案 B | 方案 C | 选定 |
| --- | --- | --- | --- | --- |
| **仓库编排** | **Rush**（底层 pnpm）<br>利：单仓多包依赖边界清；`client` / `components` / `server` 可分别构建与 CI<br>弊：多一层工具学习 | 根目录 pnpm workspace<br>利：配置短<br>弊：包一多策略与版本对齐要靠约定 | 单包塞前后端<br>利：目录最少<br>弊：UI 库与 API 难拆测、难复用 | **Rush**<br>仍是一个产品仓，只拆三个包，避免大杂烩多应用 |
| **前端** | **Next.js**<br>利：SSR/服务端能力与同仓 Node API 同语言；首屏与生成页预览更好控；少把密钥与编排推到浏览器<br>弊：相对纯 CSR 多一层心智 | Vite SPA（纯客户端渲染）<br>利：前端起得快、静态资源简单<br>弊：生成代码平台首屏与安全边界弱；业务编排仍要另挂服务，边界碎 | 其它全栈框架（如 Remix 等）<br>利：也有 SSR<br>弊：与本仓 tRPC/Prisma 资料与一人闭环成本不如 Next 顺 | **Next.js**<br>生成代码平台更吃服务端渲染：比纯 CSR 更快见到稳定首屏，也更安全（敏感编排与密钥留在服务端） |
| **数据** | SQLite 文件<br>利：零运维、CI 起得快<br>弊：多进程与无盘托管不友好 | **MySQL**<br>利：与常见线上同构；连接池/备份成熟<br>弊：要实例、连接串与迁移 | 浏览器本地<br>利：实现最快<br>弊：无事务；密钥不能放浏览器；清缓存即丢 | **MySQL**<br>项目–消息–文件一对多；一次发送要连续写消息与文件，需要服务端事务与可刷新仍在 |
| **API** | **tRPC**<br>利：端到端类型；过程即路由<br>弊：偏 TS 同仓 | REST<br>利：通用、易被非 TS 客户端调用<br>弊：手写类型易漂 | GraphQL<br>利：按需取字段<br>弊：Demo 查询简单，schema 偏重 | **tRPC**<br>过程少（create / get / send）；字段随工作区长；前后端同仓 TS |
| **运行时** | **Node**<br>利：同语言；适合编排写库 + 两次出站 HTTP<br>弊：CPU 密集不如 Go | Go<br>利：高并发、单二进制<br>弊：与 React/tRPC 分语言，契约成本翻倍 | Python<br>利：模型脚本生态近<br>弊：与 Next 分栈 | **Node**<br>与 Next、tRPC、Prisma 同语言；一人在时间盒内闭环 |
| **ORM** | **Prisma**<br>利：生成 TS 类型；迁移清晰<br>弊：抽象有学习面 | 手写 SQL<br>利：无抽象泄漏<br>弊：样板与注入面靠纪律 | 其他 ORM<br>利：各有生态<br>弊：与本栈文档统一性不如 Prisma | **Prisma**<br>schema 即文档；参数化，少直接拼 SQL |
| **模型出口** | 真调用上游<br>利：效果最真<br>弊：密钥与 CI 不稳定 | 同进程假函数<br>利：实现最短<br>弊：换真模型易改服务代码 | **独立 mock 两个 HTTP**<br>利：形状接近第三方；可分别单测<br>弊：多一个 mock 进程 | **独立 mock**<br>仅 mock 大模型出站；业务 MySQL/tRPC 不 mock；chat 与 files 协议不同；只换 `LLM_BASE_URL` |
| **样式 + UI** | **Tailwind + Headless UI**，皮在 `@atoms/components`<br>利：无障碍交互原语现成；视觉完全自控；与 Next App Router 合拍<br>弊：要自己画皮、组件包要管 Tailwind 扫描入口 | shadcn/ui（Radix + Tailwind 拷源码）<br>利：组件起步快<br>弊：默认视觉与「自研组件包」边界易糊 | DaisyUI / 现成主题<br>利：类名即组件<br>弊：模板感强、难收进 `@atoms/components` 契约 | **Tailwind + Headless UI → `@atoms/components`**<br>`client` 只组页；可复用交互与样式进组件包 |
| **可测链接托管** | GitHub Pages（`*.github.io`）<br>利：静态托管省事<br>弊：无服务端进程与数据库，否决 | 纯前端 PaaS<br>利：链接与 HTTPS 省事<br>弊：MySQL/长进程要外挂，边界碎 | **自有 VPS + 独立子域**<br>利：与其它产品 vhost 隔离；可跑 Node / 复用平台 MySQL<br>弊：要 DNS + nginx server_name | **自有 VPS + `atoms.redvolution.top`**<br>容器名 `atoms`、宿主机 3010、网络 `kun_net`；库名 `atoms` 复用已有 MySQL，不新拉镜像 |

对外入口：**<https://atoms.redvolution.top**。主机、SSH、镜像仓库与日后> `DATABASE_URL` 放在本仓 GitHub Actions Secrets 与服务器 env，不进仓库。

### 选定结果：Rush 单仓 + Next 全家桶

Rush 管 `client` / `components` / `server`；Next → tRPC → Prisma → 出站 HTTP。基础 UI（Tailwind 皮 + Headless 行为）进 `components`，业务页只在 `client`。同一套 TypeScript 串起存取与两次模型请求。

---

## 6. 未来展望

### 6.1 原则

根据建造闭环与帮助中心 [Quick Start](https://help.atoms.dev/en/articles/12129545-quick-start) 里写到的完整路径——改完要先测，再 Publish / Verify，之后用 Update 推新版；以及文末「更复杂应用还可能加上数据、登录、集成、自定义域名、多智能体」——本 Demo 只截了「说 → 看 → 再改」与对话划词，下一轮需要按同一闭环继续扩展，而不是另起一套产品叙事。改动阶段文档还写了预览选元素、上传参考；本轮只做了对话划词，指代能力也要沿这条线补。扩展顺序见下表。

### 6.2 优先级

| 顺序 | 做什么 | 依赖什么 | 为什么排这 |
| --- | --- | --- | --- |
| 1 | 接真模型（失败仍走两接口 mock） | 现有 `LLM_BASE_URL` 形状 | 不改服务编排即可验证真实生成 |
| 2 | 划词扩到预览元素 / 代码选区 | 现有 `quote` 模型 | 与对话划词同构，先补齐「指代」 |
| 3 | 版本与回滚 | 稳定生成结果 | 没有版本就不知道在发哪一次 |
| 4 | 生成物 Publish / Update 到公开地址 | 版本 | 对应文档站发布步；与 Demo 自身托管链接不是同一件事 |
| 5 | Team Mode、Cloud、登录、集成 | 主循环稳定 | 另一层产品，不改变建造循环 |

---

## 7. 本地开发与部署

### 7.1 本地

```bash
rush update
# server/.env：DATABASE_URL、LLM_BASE_URL（指向 mock）等，勿提交
cd server && rushx prisma migrate dev
rushx mock:llm                  # 在 server 包：:4010
cd ../client && rushx dev       # 默认真 tRPC；FE 契约 mock 用环境开关
```

`client/`：唯一 Next 应用与页面。`components/`：基础 UI，供 `client` 引用。`server/`：Prisma、业务过程、LLM mock。

### 7.2 部署约定

- 域名：`https://atoms.redvolution.top`
- 产物：Docker 镜像 `zen0822/atoms`；服务器目录 `/atoms`；`docker compose -p atoms`
- 与其它产品隔离：独立容器名 / 端口 / compose 项目；nginx 单独 `server_name atoms.*`
- MySQL：复用平台实例，库名 `atoms`（0001 migrate）
- 流水线：
  - **测试（仅 PR）**：`.github/workflows/test.yml` — server Vitest（MySQL service）+ client Playwright 端测
  - **部署（push `main` / 手动）**：`.github/workflows/deploy-atoms.yml`（Secrets 与 kun 同名：`DOCKER_USERNAME` / `DOCKER_TOKEN` / `SERVER_BAIZE_HOST` / `SERVER_BAIZE_USERNAME` / `SERVER_BAIZE_KEY`；须在本仓或 Org 共享中配置）
