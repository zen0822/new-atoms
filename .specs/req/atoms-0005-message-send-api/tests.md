# Tests：atoms-0005-message-send-api

## Test Cases

### TEST-001：send 校验与落库

- **type**：unit  
- **covers**：["AC-001","AC-002","AC-003"]  
- **command**：`cd server && rushx test -- message-send`  
- **Given**：已存在 project；mock LLM  
- **When**：send 空/非空 content  
- **Then**：空拒绝；非空追加消息并 upsert 文件；双 mock 调用  

### TEST-002：get 不重放模型

- **type**：unit  
- **covers**：["AC-004"]  
- **command**：`cd server && rushx test -- message-send-get-no-replay`  
- **Given**：send 成功后的 project  
- **When**：多次 get  
- **Then**：数据稳定；mock 调用次数不增加  

### TEST-003：未知项目

- **type**：unit  
- **covers**：["AC-005"]  
- **command**：`cd server && rushx test -- message-send-not-found`  
- **Given**：随机 projectId  
- **When**：send  
- **Then**：NOT_FOUND  

### TEST-004：send 本机探活

- **type**：api-live  
- **covers**：["AC-002","AC-004"]  
- **command**：本机 create → send → get（路径实现后写死）  
- **Given**：server + mock 存活  
- **When**：探活  
- **Then**：新消息与文件可见  

## Test Runs

| 日期 | 范围 | 结果 |
| --- | --- | --- |
| （未跑） |  |  |
