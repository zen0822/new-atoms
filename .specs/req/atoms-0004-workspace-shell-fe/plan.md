# Plan：atoms-0004-workspace-shell-fe

## 本 spec 类型

- [x] **仅前端（FE）**

## 方案概述

工作区左右分栏；数据来自 `project.get`。可先 fixture，合入前切真 get。  
视觉以官网 chat/Editor 为参考，定下壳层样式供 0006/0008 复用。

## 依赖与顺序

- 依赖：0001 get（已交付可真接）  
- 被依赖：0006、0008  

## 任务拆解（Tasks）

- [x] T-001：工作区路由与左右栏壳（DoD：AC-001）  
- [x] T-002：messages 列表绑定（DoD：AC-002）  
- [x] T-003：代码/预览页签 + srcDoc（DoD：AC-003–005）  
- [x] T-004：工作区视觉对齐官网参考页（DoD：AC-006）  
- [x] T-005：端测布局（DoD：tests e2e）  

## 风险与回滚

- 风险：长期停在 fixture → 排期要求与 0001 汇合后再演示持久化  
