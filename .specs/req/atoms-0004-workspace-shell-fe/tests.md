# Tests：atoms-0004-workspace-shell-fe

## Test Cases

### TEST-001：工作区左右栏与页签

- **type**：e2e  
- **covers**：["AC-001","AC-002","AC-003"]  
- **command**：`cd client && rushx test:e2e -- workspace-shell`  
- **Given**：已知 projectId（fixture 或真库）  
- **When**：打开 `/p/:id`  
- **Then**：左有对话，右可切代码/预览  

### TEST-002：预览与代码只读

- **type**：e2e  
- **covers**：["AC-004","AC-005"]  
- **command**：`cd client && rushx test:e2e -- workspace-preview-code`  
- **Given**：含 HTML 文件的项目  
- **When**：切换预览与代码  
- **Then**：预览可见内容；代码不可编辑（无写入控件）  

## Test Runs

| 日期 | 范围 | 结果 |
| --- | --- | --- |
| （未跑） |  |  |
