# Tests：atoms-0007-message-quote-api

## Test Cases

### TEST-001：无 quote 兼容

- **type**：unit  
- **covers**：["AC-001"]  
- **command**：`cd server && rushx test -- message-send-no-quote`  
- **Given**：已有 project  
- **When**：send 不带 quote  
- **Then**：与 0005 行为一致  

### TEST-002：quote 落库与出站

- **type**：unit  
- **covers**：["AC-002","AC-003","AC-005"]  
- **command**：`cd server && rushx test -- message-send-quote`  
- **Given**：存在目标 messageId  
- **When**：send 带 quote  
- **Then**：库中有 quote；chat/files 请求含引用上下文  

### TEST-003：非法 quote

- **type**：unit  
- **covers**：["AC-004"]  
- **command**：`cd server && rushx test -- message-send-quote-invalid`  
- **Given**：坏 messageId 或空 text  
- **When**：send  
- **Then**：校验失败  

### TEST-004：quote 探活

- **type**：api-live  
- **covers**：["AC-002"]  
- **command**：本机 create → send(quote) → get  
- **Given**：服务存活  
- **When**：探活  
- **Then**：get 中用户消息带 quote  

## Test Runs

| 日期 | 范围 | 结果 |
| --- | --- | --- |
| （未跑） |  |  |
