# Requirements：atoms-0001-project-create-api

status: delivered

## 本 spec 类型与测试约定

- **类型**：**API**
- **测试交付**：单测必交；实现后本机对 create/get 探活（记入 `tests.md`）

## 背景 / 问题

首页开项目需要服务端在真库落项目、首轮对话与生成文件，并供工作区 `get` 读取。`get` 并入本条，不单开 0003。

## 目标（Goals）

- `project.create({ prompt })`：非空 prompt → 事务写库 + 两次 LLM 出站（mock）→ 返回整包 Project  
- `project.get({ id })`：读 messages + files；不存在则 NOT_FOUND  
- Prisma schema：Project / Message / ProjectFile  

## 非目标（Non-goals）

- 登录、历史项目列表、流式、多 agent  
- 前端页面（见 0002 / 0004）  
- 真模型（仅 `LLM_BASE_URL` 指向 mock）  

## 验收标准（Acceptance Criteria）

- [x] AC-001：`create` 拒绝空 prompt  
- [x] AC-002：`create` 成功后库中有 Project、至少一条 user Message、一条 assistant Message、至少一文件（如 `index.html`）  
- [x] AC-003：`create` 依次调用 chat mock 与 files mock；结果写入真库  
- [x] AC-004：`get` 返回与库一致的 messages 与 files  
- [x] AC-005：`get` 未知 id → NOT_FOUND  
- [x] AC-006：模型出站失败时，已写入的用户消息仍可查或错误可区分（不出现「页面成功、库无用户句」）  

## 影响范围（Impact）

- `server/`：Prisma、tRPC router、编排服务、LLM client  
- `.specs/architecture/api.yaml`：与实现同步  

## 对应验收

根 README §2.1 主路径 1、4（持久化读）；§2.2「开项目」「刷新仍在」的数据侧。
