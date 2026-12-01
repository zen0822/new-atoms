# Plan：atoms-0002-home-create-fe

## 本 spec 类型

- [x] **仅前端（FE）**

## 方案概述

Next 首页表单 → tRPC `project.create` → `router.push(/p/[id])`。API 未就绪可用环境开关契约 mock。

## 依赖与顺序

- 理想依赖：0001 create 可用  
- 可并行：先 mock create，合入前切真 API  

## 任务拆解（Tasks）

- [ ] T-001：`client` 首页路由与居中输入 UI（DoD：空不可提交）  
- [ ] T-002：接 create + 跳转（DoD：AC-002–003）  
- [ ] T-003：失败态（DoD：AC-004）  
- [ ] T-004：端测「开项目」（DoD：tests.md e2e 绿或记 RUN）  

## 风险与回滚

- 风险：仅 mock 合入导致演示无持久化 → 合入门禁要求真 API  
