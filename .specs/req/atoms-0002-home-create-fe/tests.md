# Tests：atoms-0002-home-create-fe

## 契约 mock / 真 API

端测默认走 **契约 mock**（不是真 `project.create`）：

| 开关 | 行为 |
| --- | --- |
| `ATOMS_USE_CREATE_MOCK=1` | Next `POST /api/project.create` 返回假 id `e2e-mock-project` |
| 不设该变量 | `/api` 反代到 `ATOMS_API_PROXY`（默认 `http://127.0.0.1:4000`） |
| `NEXT_PUBLIC_TRPC_URL` | 浏览器 tRPC 基址，默认 `"/api"`（生产同 origin，nginx 剥 `/api`） |

Playwright `webServer` 已设 `ATOMS_USE_CREATE_MOCK=1`。失败用例用 `page.route` 拦截 `project.create` 强制 500。

本机真 API：先起 `server` `:4000`（及 LLM mock），**不要**设 `ATOMS_USE_CREATE_MOCK`，再 `cd client && rushx dev`。

首次端测需安装浏览器：`cd client && npx playwright install chromium`。

## Test Cases

### TEST-001：空 prompt 不可提交

- **type**：e2e  
- **covers**：["AC-001"]  
- **command**：`cd client && rushx test:e2e -- home-empty-prompt`  
- **Given**：首页  
- **When**：不填或只空白  
- **Then**：无法进入工作区  

### TEST-002：提交后进入工作区

- **type**：e2e  
- **covers**：["AC-002","AC-003"]  
- **command**：`cd client && rushx test:e2e -- home-create-success`  
- **Given**：契约 mock（`ATOMS_USE_CREATE_MOCK=1`，假 id `e2e-mock-project`）  
- **When**：输入非空并提交  
- **Then**：URL 为 `/p/e2e-mock-project`  

### TEST-003：create 失败可见错误

- **type**：e2e  
- **covers**：["AC-004"]  
- **command**：`cd client && rushx test:e2e -- home-create-fail`  
- **Given**：Playwright 拦截 `project.create` 返回 500  
- **When**：提交  
- **Then**：错误可见且未进入空白工作区  

## Test Runs

| 日期 | 范围 | 结果 |
| --- | --- | --- |
| 2026-12-02 | e2e TEST-001 `rushx test:e2e -- home-empty-prompt` | pass |
| 2026-12-02 | e2e TEST-002 `rushx test:e2e -- home-create-success`（契约 mock） | pass |
| 2026-12-02 | e2e TEST-003 `rushx test:e2e -- home-create-fail` | pass |
