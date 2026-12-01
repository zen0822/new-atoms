# atoms — 架构说明

## 概述

单仓 Rush：`client`（Next）+ `components`（基础 UI）+ `server`（tRPC / Prisma / LLM mock）。产品主路径见根 README；本节只写技术结构。

## 应用结构

```text
client/           # Next 唯一前端应用
components/       # 基础 UI，供 client 引用
server/           # tRPC、Prisma、出站 LLM client、mock:llm
.specs/           # 规划与 req
```

## 运行时

```text
浏览器
  └─ Next（client ← components）
        └─ tRPC → server
              ├─ Prisma → MySQL
              │     Project 1—* Message
              │     Project 1—* ProjectFile
              └─ LLM_BASE_URL
                    ├─ POST /v1/chat/completions
                    └─ POST /v1/files
```

## 一次发送管道（create / send 共用）

1. 写用户 Message（可选 quote）
2. chat/completions → 写助手 Message
3. files → 按 projectId + path upsert
4. 返回整包 Project

失败时：已写入的用户消息仍可查或可提示重试。刷新只 `get`，不重放模型。

## 部署

- 域名：`https://atoms.redvolution.top`  
- 客户端容器：`atoms`（:3000，宿主机 3010），网络 `kun_net`  
- MySQL：复用平台实例，库名 `atoms`（不新拉 mysql 镜像）  
- 流水线：本仓 `deploy-atoms.yml`；平台 nginx 需 `atoms.conf.template` + `NGINX_PROXY_ATOMS`  
