# Tests：atoms-0008-quote-ask-fe

## Test Cases

### TEST-001：划词出现追问

- **type**：e2e  
- **covers**：["AC-001","AC-002"]  
- **command**：`cd client && rushx test:e2e -- quote-selection`  
- **Given**：工作区有消息  
- **When**：单条内划词 / 跨条划词  
- **Then**：仅单条内可用「追问这段」  

### TEST-002：引用发送与展示

- **type**：e2e  
- **covers**：["AC-003","AC-004","AC-005"]  
- **command**：`cd client && rushx test:e2e -- quote-send`  
- **Given**：已点「追问这段」  
- **When**：输入并发送  
- **Then**：请求含 quote；气泡可见引用  

## Test Runs

| 日期 | 范围 | 结果 |
| --- | --- | --- |
| 2026-12-02 | e2e TEST-001 `cd client && rushx test:e2e -- quote-selection` | pass |
| 2026-12-02 | e2e TEST-002 `cd client && rushx test:e2e -- quote-send` | pass |
