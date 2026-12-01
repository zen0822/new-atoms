# Plan：atoms-0008-quote-ask-fe

## 本 spec 类型

- [x] **仅前端（FE）**

## 方案概述

消息节点带 `data-message-id`；划词菜单写入 Composer quote state；send 带上 0007 契约。

## 依赖与顺序

- 依赖：0006 Composer、0007 API  

## 任务拆解（Tasks）

- [ ] T-001：消息 data-message-id + 划词检测（DoD：AC-001–002）  
- [ ] T-002：引用条 UI（DoD：AC-003）  
- [ ] T-003：send 带 quote + 气泡展示（DoD：AC-004–005）  
- [ ] T-004：端测划词主路径（DoD：e2e）  

## 风险与回滚

- 风险：选区落在错误节点 → 严格校验单条 message 容器  
