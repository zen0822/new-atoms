# Plan：atoms-0006-workspace-send-fe

## 本 spec 类型

- [x] **仅前端（FE）**

## 方案概述

工作区 Composer → `message.send` → 用返回整包刷新 UI（或再 get）。

## 依赖与顺序

- 依赖：0004 壳、0005 send  
- 可短时契约 mock，合入前真 API  

## 任务拆解（Tasks）

- [x] T-001：Composer UI 与空内容校验（DoD：AC-001）  
- [x] T-002：接 send 并刷新栏（DoD：AC-002–003）  
- [x] T-003：发送中态（DoD：AC-004）  
- [x] T-004：端测再改一处（DoD：e2e）  

## 风险与回滚

- 风险：只更新一侧 → 统一用返回 bundle 刷新  
