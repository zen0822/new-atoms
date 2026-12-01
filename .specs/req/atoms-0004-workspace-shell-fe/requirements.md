# Requirements：atoms-0004-workspace-shell-fe

## 本 spec 类型与测试约定

- **类型**：**FE**
- **测试交付**：可先 fixture/契约 mock；端测布局；合入前接真 `project.get`

## 背景 / 问题

开项目后要在工作区看到对话与代码/预览。

## 目标（Goals）

- `/p/[projectId]`：左对话，右「代码 | 预览」切换  
- 预览用 iframe `srcDoc`（或等价）展示生成 HTML  
- 代码页签只读展示文件内容  

## 非目标（Non-goals）

- 发送（0006）、划词（0008）  
- 预览点选、设备切换、可写编辑器  

## 产品流程 / UI 示意

### 产品流程

```mermaid
flowchart LR
  A["进入 /p/:id"] --> B["project.get"]
  B --> C["左 messages"]
  B --> D["右 代码/预览"]
```

### UI 示意

```text
┌─ 工作区 ─────────────────────────┐
│ 对话列表          │ 代码 | 预览   │
│ …                 │ (只读/iframe) │
└───────────────────┴──────────────┘
```

## 验收标准（Acceptance Criteria）

- [ ] AC-001：路由 `/p/[projectId]` 可打开工作区壳  
- [ ] AC-002：左侧展示 messages（真 get 或 fixture）  
- [ ] AC-003：右侧可在「代码」「预览」间切换  
- [ ] AC-004：预览能渲染当前 HTML 类文件内容  
- [ ] AC-005：代码区只读  

## 影响范围（Impact）

- `client/`：工作区页与栏布局  
- `components/`：可选布局 primitive  

## 对应验收

根 README §2.1 主路径 2；§2.2「工作区布局」
