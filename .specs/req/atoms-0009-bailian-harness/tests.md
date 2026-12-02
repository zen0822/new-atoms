# Tests：atoms-0009-bailian-harness

## Test Cases

### TEST-001：Bailian client 单测（假 fetch）

- **type**：unit  
- **covers**：["AC-001","AC-003","AC-004"]  
- **command**：`cd server && rushx test -- bailian`  
- **Given**：假 fetch 返回 chat completions / JSON files  
- **When**：`createBailianLlmClient` chat + generateFiles  
- **Then**：使用 `BAILIAN_DEFAULT_MODEL` 或 fallback；请求含 Bearer 与 system 约束；files 解析成功  

### TEST-002：runtime config / fallback model

- **type**：unit  
- **covers**：["AC-001","AC-002"]  
- **command**：`cd server && rushx test -- llm-provider`  
- **Given**：env 有/无 `BAILIAN_DEFAULT_MODEL`  
- **When**：`resolveBailianModel` / `resolveLlmRuntimeConfig`  
- **Then**：fallback `deepseek-v4.1-flash`；Key/base 正确读取  

### TEST-003：既有 server 单测回归

- **type**：unit  
- **covers**：["AC-006"]  
- **command**：`cd server && rushx test`  
- **Given**：测试注入 stub LlmClient  
- **When**：全量 server vitest  
- **Then**：全绿  

### TEST-004：契约端测回归

- **type**：e2e  
- **covers**：["AC-006"]  
- **command**：`cd client && rushx test:e2e -- e2e/home-create-success.spec.ts e2e/home-quick-2048.spec.ts e2e/workspace-shell.spec.ts`  
- **Given**：Playwright webServer 契约 mock（FE 仅，非 LLM）  
- **When**：跑上述 spec  
- **Then**：全绿  

### TEST-005：live 冒烟（有 Key 才跑）

- **type**：e2e  
- **covers**：["AC-007"]  
- **command**：`cd client && rushx test:e2e.live`（需本机/预发真栈 + `BAILIAN_API_KEY`；无 Key 则 skip）  
- **Given**：Next 反代真 api（Bailian）；**关闭** `ATOMS_USE_*_MOCK`；用 `playwright.live.config.ts`  
- **When**：温度换算反模板、reload 持久化（live spec）  
- **Then**：通过或显式 skip  


### TEST-006：顶栏抽屉列表

- **type**：e2e  
- **covers**：["AC-008"]  
- **command**：`cd client && rushx test:e2e -- e2e/app-drawer-list.spec.ts`  
- **Given**：契约 mock list  
- **When**：首页点菜单 → 点 2048 项  
- **Then**：进入对应 `/p/:id`，顶栏仍在  

## Test Runs

| 日期 | 范围 | 结果 |
| --- | --- | --- |
| 2026-12-02 | unit TEST-001 `rushx test -- bailian` | pass |
| 2026-12-02 | unit TEST-002 `rushx test -- llm-provider` | pass |
| 2026-12-02 | unit TEST-003 `cd server && rushx test` | pass（25） |
| 2026-12-02 | e2e TEST-004 home-create / home-quick-2048 / workspace-shell | pass |
| 2026-12-02 | e2e TEST-005 `rushx test:e2e.live` | skip（无 BAILIAN_API_KEY） |
| 2026-12-02 | e2e TEST-006 app-drawer-list + home/workspace 回归 | pass |
| 2026-12-02 | unit `rushx test -- project-list` | pass |
