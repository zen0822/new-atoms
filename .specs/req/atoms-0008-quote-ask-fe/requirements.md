# Requirements：atoms-0008-quote-ask-fe

## 本 spec 类型与测试约定

- **类型**：**FE**
- **测试交付**：端测划词 → 引用条 → 发送后气泡可见 quote

## 背景 / 问题

对话变长后需要把原文钉进下一次提问。

## 目标（Goals）

- 选区落在单条 `data-message-id` 内时出现「追问这段」  
- Composer 显示引用条，发送带 `quote`  
- 发出后气泡可见引用  

## 非目标（Non-goals）

- 跨消息选区、代码区/预览划词  

## 产品流程 / UI 示意

### 产品流程

```mermaid
flowchart LR
  A["划中单条消息原文"] --> B["追问这段"]
  B --> C["Composer 引用条"]
  C --> D["send 带 quote"]
  D --> E["气泡展示引用"]
```

### UI 示意

```text
┌─ 消息气泡 ─────────────┐
│ …选中的原文…  [追问这段] │
└────────────────────────┘
Composer: ┌引用原文┐ 问题…  (发送)
```

## 验收标准（Acceptance Criteria）

- [ ] AC-001：选区在单条消息内时出现「追问这段」  
- [ ] AC-002：跨消息或无效选区不出现或不可用  
- [ ] AC-003：确认后 Composer 带引用条，可清除  
- [ ] AC-004：发送调用带 `quote: { messageId, text }`  
- [ ] AC-005：发送后对话中可见该引用展示  

## 影响范围（Impact）

- `client/`：消息气泡、划词浮层、Composer 引用条  
- `server/src/harness/`：薄 agent harness（双出站 + quote 拼装；无额度）  
- `.github/workflows/test.yml`：PR 阶段单测 + 端测门禁  
- 根 README §3.3：Harness 说明；§7.2 CI / 部署分流  

## 对应验收

根 README §2.1 主路径 5；§2.2「划词」
