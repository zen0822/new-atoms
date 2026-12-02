# Requirements：atoms-0000-repo-scaffold

status: delivered

## 本 spec 类型与测试约定

- **类型**：**Full**（仓级脚手架 + 工程纪律 + 首次部署）
- **测试交付**：安装与构建可跑通；部署流水线可触发；无业务单测要求

## 背景 / 问题

业务 req（0001+）需要可编译的 Rush 单仓壳，以及可演示的 HTTPS 入口。骨架与业务验收分开。

## 目标（Goals）

- Rush 三包：`client` / `components` / `server`  
- 代理技能 **astack**、VS Code 工作区配置、共享 `tsconfig.base`、commitlint  
- 部署：`https://atoms.redvolution.top`（独立子域；容器 `atoms`；宿主机 3010；加入 `kun_net`）  
- MySQL：**不**新拉镜像；复用平台已有实例，业务库名 `atoms`（建库/migrate 留给 0001）  

## 非目标（Non-goals）

- Prisma schema / migrate、tRPC create/get/send、业务页、LLM mock 实现  
- 新建第二套 MySQL 容器  

## 验收标准（Acceptance Criteria）

- [x] AC-001：根目录有 `rush.json`，注册三包  
- [x] AC-002：`rush update` 可完成  
- [x] AC-003：`components` 导出基础组件；`client` 占位页可引用  
- [x] AC-004：`server` 占位可启动（如 `/health`）  
- [x] AC-005：`server/.env.example` 含 `DATABASE_URL`、`LLM_BASE_URL`  
- [x] AC-006：存在 `.cursor/skills/astack/`（feature / verify / close）  
- [x] AC-007：存在 `.vscode/settings.json`（与 extensions 推荐）  
- [x] AC-008：`tsconfig.base.json` + commitlint 配置入仓  
- [x] AC-009：`docker/atoms` + 部署流水线可将客户端部署到 VPS（容器名 `atoms`，端口 3010；Secrets 用与平台仓同名项，可由平台仓 `deploy-atoms` workflow_dispatch 触发）  
- [x] AC-010：`https://atoms.redvolution.top` 可打开占位页（依赖 DNS + 平台 nginx 挂载 atoms 模板并指向 `http://atoms:3000`）  

## 影响范围（Impact）

- `rush.json`、`client/`、`components/`、`server/`、`docker/atoms/`、`.github/workflows/`  
- `.cursor/skills/astack/`、`.vscode/`、`tsconfig.base.json`、`commitlint.config.cjs`  
- 平台 nginx 需挂载 `atoms.conf.template` 与 `NGINX_PROXY_ATOMS`（运维/平台仓）  

## 对应

为 M1 提供可开发与可点开的底座；主路径业务仍见 0001+。
