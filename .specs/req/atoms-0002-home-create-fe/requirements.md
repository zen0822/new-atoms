# Requirements：atoms-0002-home-create-fe

status: delivered

## 本 spec 类型与测试约定

- **类型**：**FE**
- **测试交付**：可临时契约 mock；单测（若有组件逻辑）+ 端测主路径；合入演示前打真 create

## 背景 / 问题

用户在首页输入一句话开项目，成功后进入工作区。

## 目标（Goals）

- 首页居中输入与提交  
- 空内容不可提交  
- 成功调用 `project.create` 后进入 `/p/:id`  

## 非目标（Non-goals）

- 历史项目列表、登录  
- 工作区壳（0004）  

## 产品流程 / UI 示意

### 产品流程

```mermaid
flowchart LR
  A["首页输入 prompt"] --> B["提交"]
  B --> C["project.create"]
  C --> D["/p/:id 工作区"]
```

### UI 示意

```text
┌──────────── 首页 ────────────┐
│         [ 一句话描述… ]       │
│            (提交)             │
└──────────────────────────────┘
```

## 验收标准（Acceptance Criteria）

- [x] AC-001：空 prompt 无法提交（按钮禁用或校验提示）  
- [x] AC-002：非空提交后调用 create（真 API 或约定开关下的契约 mock）  
- [x] AC-003：成功后路由为 `/p/:id`，id 来自 create 返回  
- [x] AC-004：create 失败时有可见错误，不进入空白工作区  

## 影响范围（Impact）

- `client/`：首页路由与表单  
- `components/`：若抽输入/按钮基础件  

## 对应验收

根 README §2.1 主路径 1；§2.2「开项目」
