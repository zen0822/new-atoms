# Plan：atoms-0005-message-send-api

## 本 spec 类型

- [x] **仅后端 / 契约（API）**

## 方案概述

抽取与 create 共用的发送管道；`message.send` 挂上。不在此实现 quote 字段。

## 依赖与顺序

- 依赖：0001（模型与管道）  
- 被依赖：0006、0007  

## 任务拆解（Tasks）

- [x] T-001：抽取 shared pipeline（DoD：create 仍绿）  
- [x] T-002：实现 `message.send`（DoD：AC-001–003）  
- [x] T-003：get 刷新无重放（DoD：AC-004）  
- [x] T-004：NOT_FOUND（DoD：AC-005）  
- [x] T-005：更新 api.yaml  

## 风险与回滚

- 风险：与 create 分叉两套编排 → 强制单管道函数  
