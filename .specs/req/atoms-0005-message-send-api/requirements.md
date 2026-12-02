# Requirements：atoms-0005-message-send-api

status: delivered

## 本 spec 类型与测试约定

- **类型**：**API**
- **测试交付**：单测 + 本机探活；验证追加消息与文件 upsert、刷新不重放

## 背景 / 问题

用户在工作区再发一句，需复用 create 同一管道改对话与文件。

## 目标（Goals）

- `message.send({ projectId, content })`（本条不含 quote，见 0007）  
- 真库追加消息 + upsert 文件  
- 刷新后 `get` 可见，不重放模型  

## 非目标（Non-goals）

- 排队、停止、版本卡、流式  
- quote（0007）  
- FE 发送框（0006）  

## 验收标准（Acceptance Criteria）

- [x] AC-001：空 content 拒绝  
- [x] AC-002：成功后 messages 增加 user + assistant；files 按 path upsert  
- [x] AC-003：出站 chat（带上下文）与 files（带当前文件 + instruction）各走 mock  
- [x] AC-004：同一 project 再次 `get` 可见新消息与文件，无额外模型调用  
- [x] AC-005：未知 projectId → NOT_FOUND（或等价）  

## 影响范围（Impact）

- `server/`：复用 0001 编排；新增 send  
- `.specs/architecture/api.yaml`  

## 对应验收

根 README §2.1 主路径 3–4；§2.2「再改一处」「刷新仍在」
