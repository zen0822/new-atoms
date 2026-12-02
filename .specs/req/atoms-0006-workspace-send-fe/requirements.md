# Requirements：atoms-0006-workspace-send-fe

status: delivered

## 本 spec 类型与测试约定

- **类型**：**FE**
- **测试交付**：端测发送与刷新；合入前真 `message.send`

## 背景 / 问题

工作区需要输入并发送，刷新对话与预览。

## 目标（Goals）

- Composer 发送非空内容  
- 调用 `message.send` 后左右栏更新  

## 非目标（Non-goals）

- 划词引用条（0008）  
- 停止生成、排队  

## 产品流程 / UI 示意

### 产品流程

```mermaid
flowchart LR
  A["Composer 输入"] --> B["message.send"]
  B --> C["刷新 messages"]
  B --> D["刷新 代码/预览"]
```

### UI 示意

```text
┌─ 工作区 ──────────────────────┐
│ 对话…                         │
│ [ Composer ________ ] (发送)  │
└───────────────────────────────┘
```

## 验收标准（Acceptance Criteria）

- [x] AC-001：空内容不可发送  
- [x] AC-002：发送成功后左侧出现新 user/assistant 消息  
- [x] AC-003：预览或代码随返回 files 更新  
- [x] AC-004：发送中有加载/禁用态，避免重复连点导致混乱（最小可用即可）  

## 影响范围（Impact）

- `client/`：Composer 与工作区数据刷新  

## 对应验收

根 README §2.1 主路径 3；§2.2「再改一处」
