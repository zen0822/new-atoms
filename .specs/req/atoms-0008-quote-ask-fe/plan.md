# Plan：atoms-0008-quote-ask-fe

## 本 spec 类型

- [x] **全栈（FE + 薄 harness 抽层）**

## 方案概述

消息节点带 `data-message-id`；划词菜单写入 Composer quote state；send 带上 0007 契约。  
顺带抽出 `server/src/harness`：双出站 + quote 拼装；`get` 不进 harness。

## 依赖与顺序

- 依赖：0006 Composer、0007 API  

## 任务拆解（Tasks）

- [x] T-001：消息 data-message-id + 划词检测（DoD：AC-001–002）  
- [x] T-002：引用条 UI（DoD：AC-003）  
- [x] T-003：send 带 quote + 气泡展示（DoD：AC-004–005）  
- [x] T-004：端测划词主路径（DoD：e2e）  
- [x] T-005：抽出薄 harness（双出站 + quote 拼装；README §3.3）  
- [x] T-006：Tailwind + Headless UI；`@atoms/components` 封装 Button / Textarea / Alert / Chip / Tabs；TopProgress 改 Tailwind；首页与工作区改用组件包  
- [x] T-007：PR 门禁 `.github/workflows/test.yml`（server 单测 + client 端测；仅 `pull_request`）；README 写清与 deploy 分流  

## 风险与回滚

- 风险：选区落在错误节点 → 严格校验单条 message 容器  
- 风险：抽 harness 改坏 create/send → 单测 message-send* / create-* 守住  
