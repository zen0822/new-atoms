# Requirements：atoms-0009-bailian-harness

status: in-progress

## 本 spec 类型与测试约定

- **类型**：**Full**（API + deploy 注入 + 验收冒烟端测）
- **测试交付**：单测用进程内 stub LlmClient（不打真网）；`e2e/live` 有 Key 才跑（CI 默认可 skip）

## 背景 / 问题

面试验收要求**真实大模型**按用户输入生成/修改应用；keyword mock 与固定模板不能代替最终生成能力。温度换算等未预设需求必须能走通；待办刷新保留、2048 重新开始需在生成约束中默认带上（用户提示词不必口述）。

## 目标（Goals）

- harness **仅**走百炼 OpenAI 兼容 chat（`BAILIAN_API_KEY` 必填）
- `generateFiles` 用**第二次** chat + JSON 解析出 `{ files }`（百炼无 `/v1/files`）
- 模型 id：`process.env.BAILIAN_DEFAULT_MODEL ?? 'deepseek-v4.1-flash'`
- 出站 system 注入：列表状态用 localStorage；2048 须有重新开始；有 existing files 时以修改为主
- 部署：`BAILIAN_API_KEY` 经 GitHub Secret 注入 **atoms-api**；**无**独立 LLM mock 容器

## 非目标（Non-goals）

- keyword / HTTP mock LLM 服务
- 经 xiezhi 代理、完整 agent 工具环、额度治理 UI
- iframe 运行时状态回写 server（待办刷新靠生成代码内 localStorage）
- 预置「温度换算」等业务模板

## 验收标准（Acceptance Criteria）

- [ ] AC-001：`BAILIAN_DEFAULT_MODEL` 可 env 配置；未设时 fallback `deepseek-v4.1-flash`
- [ ] AC-002：单测注入 stub `LlmClient`，不打真网、不依赖 mock-server
- [ ] AC-003：运行时 chat 与 files 均走百炼 chat completions（files 为第二次调用 + JSON）；缺 Key 时失败可辨
- [ ] AC-004：出站 messages 含系统约束（localStorage 列表状态、2048 重开、既有文件上修改）
- [ ] AC-005：deploy / compose 能把 `BAILIAN_API_KEY` 注入 atoms-api；`.env.example` 文档化变量；无 atoms-llm
- [ ] AC-006：既有 server 单测与 client 契约端测仍绿
- [ ] AC-007：`e2e/live` 冒烟用例存在（温度换算反模板、对话修改、待办刷新、2048 重开、get 持久化）；无 Key 时 skip 并在 tests 标明
- [ ] AC-008：首页与工作区顶栏左侧菜单打开抽屉；`project.list` 展示工作区列表；点击进入 `/p/:id`（演示免登录列全库）

## 影响范围（Impact）

- `server/src/llm/`、`server/src/trpc/context.ts`、可选 harness 拼装
- `server`：`project.list`；`client`：AppChrome / Drawer
- `docker/atoms/docker-compose.yml`、`.github/workflows/deploy-atoms.yml`
- `client/e2e/live/`（可选跑）；`e2e/app-drawer-list.spec.ts`
- `.specs/planning/tasks.md` / `roadmap.md` / `development/context.md`

## 对应验收

面试官冒烟：真模型生成与修改、未预设需求、待办刷新、2048 重开、链接+代码版本复测。
