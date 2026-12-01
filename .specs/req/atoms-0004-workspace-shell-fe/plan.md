# Plan：atoms-0004-workspace-shell-fe

## 本 spec 类型

- [x] **仅前端（FE）**

## 方案概述

工作区左右分栏；数据来自 `project.get`。可先 fixture 并行 0001，合入前切真 get。

## 依赖与顺序

- 并行：0001 get  
- 被依赖：0006、0008  

## 任务拆解（Tasks）

- [ ] T-001：工作区路由与左右栏壳（DoD：AC-001）  
- [ ] T-002：messages 列表绑定（DoD：AC-002）  
- [ ] T-003：代码/预览页签 + srcDoc（DoD：AC-003–005）  
- [ ] T-004：端测布局（DoD：tests e2e）  

## 风险与回滚

- 风险：长期停在 fixture → 排期要求与 0001 汇合后再演示持久化  
