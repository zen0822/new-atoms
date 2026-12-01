# Tests：atoms-0002-home-create-fe

## Test Cases

### TEST-001：空 prompt 不可提交

- **type**：e2e  
- **covers**：["AC-001"]  
- **command**：`cd client && rushx test:e2e -- home-empty-prompt`（路径实现后改实）  
- **Given**：首页  
- **When**：不填或只空白  
- **Then**：无法进入工作区  

### TEST-002：提交后进入工作区

- **type**：e2e  
- **covers**：["AC-002","AC-003"]  
- **command**：`cd client && rushx test:e2e -- home-create-success`  
- **Given**：真 API 或契约 mock 约定开  
- **When**：输入非空并提交  
- **Then**：URL 为 `/p/:id`  

### TEST-003：create 失败可见错误

- **type**：e2e  
- **covers**：["AC-004"]  
- **command**：`cd client && rushx test:e2e -- home-create-fail`  
- **Given**：create 返回错误  
- **When**：提交  
- **Then**：错误可见且未进入空白工作区  

## Test Runs

| 日期 | 范围 | 结果 |
| --- | --- | --- |
| （未跑） |  |  |
