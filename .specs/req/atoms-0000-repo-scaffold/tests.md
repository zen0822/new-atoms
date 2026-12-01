# Tests：atoms-0000-repo-scaffold

## Test Cases

### TEST-001：Rush 安装

- **type**：manual  
- **covers**：["AC-001","AC-002"]  
- **command**：`cd /home/zen/git/new-atoms && rush update`  
- **Given**：已配置 rush.json 与三包  
- **When**：执行 rush update  
- **Then**：成功结束，无缺包错误  

### TEST-002：client 可引用 components

- **type**：manual  
- **covers**：["AC-003"]  
- **command**：`cd client && rushx build`（或 `rushx dev` 启动后打开 `/` 见占位）  
- **Given**：rush update 完成  
- **When**：构建或打开首页  
- **Then**：页面含来自 `@atoms/components` 的内容  

### TEST-003：server 占位与 env 示例

- **type**：manual  
- **covers**：["AC-004","AC-005"]  
- **command**：`test -f server/.env.example && cd server && rushx start`（或 `node` 占位脚本）  
- **Given**：环境示例存在  
- **When**：检查文件并跑占位入口  
- **Then**：示例含 DATABASE_URL、LLM_BASE_URL；进程可启动并退出或常驻健康  

## Test Runs

| 日期 | 范围 | 结果 |
| --- | --- | --- |
| 2026-12-02 | `rush update`；`rush build`（三包）；`rushx start` → GET `/health` | pass |
