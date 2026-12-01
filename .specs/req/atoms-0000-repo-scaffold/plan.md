# Plan：atoms-0000-repo-scaffold

## 本 spec 类型

- [x] **全栈小改动**（脚手架 + 部署）

## 方案概述

Rush 三包壳 + astack / VS Code / tsconfig / commitlint；Docker 只跑 Next 客户端，加入已有 `kun_net`；域名 `atoms.redvolution.top` 由平台 nginx 反代。MySQL 复用平台实例、库名 `atoms`（0001 再建）。

## 任务拆解（Tasks）

- [x] T-001：Rush 根配置与三包  
- [x] T-002：`components` 最小导出  
- [x] T-003：`server` 占位 + `.env.example`  
- [x] T-004：`client` Next 占位页  
- [x] T-005：`rush update` / `rush build` 冒烟  
- [x] T-006：astack + `.vscode` + `tsconfig.base` + commitlint  
- [x] T-007：`docker/atoms` + `deploy-atoms.yml`  
- [ ] T-008：配置 Secrets、触发部署、确认域名或 :3010 通（DoD：AC-009/010）  

## 风险与回滚

- 风险：new-atoms 仓缺 Docker/SSH Secrets；DNS/证书未含 `atoms.`  
- 回滚：停 `atoms` 容器；nginx 去掉 atoms server 块  
