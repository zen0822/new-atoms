# Requirements：atoms-0007-message-quote-api

status: delivered

## 本 spec 类型与测试约定

- **类型**：**API**
- **测试交付**：单测 + 探活；quote 落库与 mock 入参

## 背景 / 问题

划词追问需要 `message.send` 携带可选引用，并进入模型上下文。

## 目标（Goals）

- `message.send` 增加可选 `quote: { messageId, text }`  
- 用户 Message 持久化 quote JSON  
- 出站 chat：先原文再问题；files：优先改命中片段（mock 可简化但协议带上引用）  

## 非目标（Non-goals）

- 前端划词 UI（0008）  
- 代码区/预览划词  

## 验收标准（Acceptance Criteria）

- [x] AC-001：无 quote 时行为与 0005 兼容  
- [x] AC-002：有 quote 时用户 Message 存 quote；get 可读回  
- [x] AC-003：chat mock 请求含引用原文与用户问题  
- [x] AC-004：quote.messageId 不存在或 text 空 → 校验失败  
- [x] AC-005：files 出站带上引用相关上下文（至少字段存在，mock 可固定响应）  

## 影响范围（Impact）

- `server/`：send 入参与 Message.quote  
- `architecture/api.yaml`  

## 对应验收

根 README §2.1 主路径 5（数据/契约侧）；§2.2「划词」
