# Requirements：atoms-0004-workspace-shell-fe

status: delivered

## 本 spec 类型与测试约定

- **类型**：**FE**
- **测试交付**：可先 fixture/契约 mock；端测布局；合入前接真 `project.get`

## 背景 / 问题

开项目后要在工作区看到对话与代码/预览。

## 目标（Goals）

- `/p/[projectId]`：左对话，右「代码 | 预览」切换  
- 预览用 iframe `srcDoc`（或等价）展示生成 HTML  
- 代码页签只读展示文件内容  
- **外观对齐官网工作区**：整体气质与 atoms.dev 聊天 + Editor 一致（布局比例、栏、页签、对话区与预览区）  

## 非目标（Non-goals）

- 发送（0006）、划词（0008）  
- 预览点选、设备切换、可写编辑器  
- 逐像素还原官网；不抄官网专有品牌资产 / 文案体系以外的闭源实现  

## 产品流程 / UI 示意

### 产品流程

```mermaid
flowchart LR
  A["进入 /p/:id"] --> B["project.get"]
  B --> C["左 messages"]
  B --> D["右 代码/预览"]
```

### UI 示意

参考官网工作区（聊天 + Editor），本 Demo 结构：

```text
┌─ 工作区（对齐 atoms.dev chat / Editor 气质）─┐
│ 对话列表          │ 代码 | 预览               │
│ …                 │ (只读/iframe)             │
└───────────────────┴──────────────────────────┘
```

**视觉参考**：[atoms.dev 工作区示例](https://atoms.dev/zh/chat/0d86f0bb72e14b04910f398f23aa43b5?block=Editor)（以当前官网该页布局与密度为准；链接失效则以 atoms.dev 同类 chat/Editor 页为准）

## 验收标准（Acceptance Criteria）

- [x] AC-001：路由 `/p/[projectId]` 可打开工作区壳  
- [x] AC-002：左侧展示 messages（真 get 或 fixture）  
- [x] AC-003：右侧可在「代码」「预览」间切换  
- [x] AC-004：预览能渲染当前 HTML 类文件内容  
- [x] AC-005：代码区只读  
- [x] AC-006：工作区一眼可辨为「左对话 + 右代码/预览」；栏宽、页签与对话/预览区密度对齐官网参考页气质（非默认未修饰浏览器控件堆叠）  

## 影响范围（Impact）

- `client/`：工作区页与栏布局、工作区视觉 token/样式  
- `components/`：可选布局 primitive  
- 后续 0006 / 0008：沿用本 req 定下的工作区视觉语言，不另起一套  

## 对应验收

根 README §2.1 主路径 2；§2.2「工作区布局」
