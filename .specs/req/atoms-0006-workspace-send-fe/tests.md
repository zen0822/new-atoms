# Tests：atoms-0006-workspace-send-fe

## Test Cases

端测默认契约 mock：`ATOMS_USE_SEND_MOCK=1`（Playwright `webServer` 已设；也可随 `ATOMS_USE_CREATE_MOCK=1`）。

### TEST-001：发送更新对话与预览

- **type**：e2e  
- **covers**：["AC-001","AC-002","AC-003"]  
- **command**：`cd client && rushx test:e2e -- workspace-send`  
- **Given**：已打开工作区（get mock）  
- **When**：输入并发送  
- **Then**：新消息可见；预览或代码有变化  

### TEST-002：发送中不可乱点

- **type**：e2e  
- **covers**：["AC-004"]  
- **command**：`cd client && rushx test:e2e -- workspace-send-pending`  
- **Given**：send 延迟（page.route）  
- **When**：发送中再次点击  
- **Then**：不产生错乱双提交（或二次被忽略）  

## Test Runs

| 日期 | 范围 | 结果 |
| --- | --- | --- |
| 2026-12-02 | e2e TEST-001 `cd client && rushx test:e2e -- workspace-send` | pass |
| 2026-12-02 | e2e TEST-002 `cd client && rushx test:e2e -- workspace-send-pending` | pass |
