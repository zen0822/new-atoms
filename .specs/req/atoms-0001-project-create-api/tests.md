# Tests：atoms-0001-project-create-api

> 脚手架未就绪时 command 为约定目标；实现后补齐路径并记 RUN。

## Test Cases

### TEST-001：create 拒绝空 prompt

- **type**：unit  
- **covers**：["AC-001"]  
- **command**：`cd server && rushx test -- create-validation`（实现后改为真实 jest/vitest 路径）  
- **Given**：空或空白 prompt  
- **When**：调用 `project.create`  
- **Then**：校验失败，不写库  

### TEST-002：create 落库与双 mock

- **type**：unit  
- **covers**：["AC-002","AC-003"]  
- **command**：`cd server && rushx test -- create-persist`  
- **Given**：mock LLM 可用、测试库就绪  
- **When**：`create({ prompt: "做一个计数器" })`  
- **Then**：Project/Messages/File 存在；chat 与 files 各调用一次  

### TEST-003：get 整包与 NOT_FOUND

- **type**：unit  
- **covers**：["AC-004","AC-005"]  
- **command**：`cd server && rushx test -- project-get`  
- **Given**：已 create 的 id；以及随机 id  
- **When**：`project.get`  
- **Then**：整包一致；未知 id → NOT_FOUND  

### TEST-004：create/get 本机探活

- **type**：api-live  
- **covers**：["AC-002","AC-004"]  
- **env**：localhost-api  
- **command**：起 server + mock:llm 后，按实现文档调用 create 再 get（路径实现时写死）  
- **Given**：本机服务存活  
- **When**：create → get  
- **Then**：返回含 messages 与 files  

### TEST-005：出站失败时用户消息可追溯

- **type**：unit  
- **covers**：["AC-006"]  
- **command**：`cd server && rushx test -- create-llm-fail`  
- **Given**：chat mock 强制失败  
- **When**：create  
- **Then**：错误可区分；用户消息已落库或明确未提交策略与文档一致  

## Test Runs

| 日期 | 范围 | 结果 |
| --- | --- | --- |
| （未跑） |  |  |
