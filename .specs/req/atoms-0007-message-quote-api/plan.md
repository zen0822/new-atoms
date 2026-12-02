# Plan：atoms-0007-message-quote-api

## 本 spec 类型

- [x] **仅后端 / 契约（API）**

## 方案概述

扩展 send 入参与落库；管道内把 quote 拼进 LLM 请求。

## 依赖与顺序

- 依赖：0005  
- 被依赖：0008  

## 任务拆解（Tasks）

- [x] T-001：schema/类型支持 quote（DoD：可空 JSON）  
- [x] T-002：校验 messageId/text（DoD：AC-004）  
- [x] T-003：落库 + LLM 拼装（DoD：AC-002–003、AC-005）  
- [x] T-004：无 quote 回归（DoD：AC-001）  
- [x] T-005：更新 api.yaml  

## 风险与回滚

- 风险：破坏无 quote 路径 → 单测锁 AC-001  
