# Plan：atoms-0001-project-create-api

## 本 spec 类型

- [x] **仅后端 / 契约（API）**

## 方案概述

在 `server` 建立 Prisma 模型与 tRPC：`project.create` / `project.get`。create 走 README 管道（写用户消息 → chat → 写助手 → files upsert）。LLM 基地址指向独立 mock 进程。

## 依赖与顺序

- 依赖：`atoms-0000-repo-scaffold`（Rush + `server` 壳）  
- 被依赖：0002（create）、0004（get）、0005（复用管道）  

## 任务拆解（Tasks）

- [x] T-001：Prisma schema（Project / Message / ProjectFile）+ 首次 migrate（DoD：能连库 migrate）  
- [x] T-002：LLM HTTP client + 本地 `mock:llm` 两接口（DoD：手动 curl 通）  
- [x] T-003：`project.create` 编排与事务（DoD：单测 AC-001–003）  
- [x] T-004：`project.get`（DoD：单测 AC-004–005）  
- [x] T-005：失败路径 AC-006（DoD：单测或探活记录）  
- [x] T-006：同步 `architecture/api.yaml`（DoD：与 router 字段一致）  

## 风险与回滚

- 风险：无 DB 时无法验持久化 → 本地/CI 提供测试库  
- 回滚：revert 本分支；不留半截 migrate 未文档化  
