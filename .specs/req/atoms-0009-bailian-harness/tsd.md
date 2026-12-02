# TSD：atoms-0009-bailian-harness

## 落点

| 模块 | 路径 |
| --- | --- |
| 配置 | `server/src/llm/config.ts` — `BAILIAN_*`、`LLM_PROVIDER`、fallback model |
| Mock client | 现有 `server/src/llm/client.ts` |
| Bailian client | `server/src/llm/bailian.ts` — chat + files(JSON) |
| 工厂 | `server/src/trpc/context.ts` — `createAppContext` |
| System 约束 | `server/src/llm/prompts.ts` |
| Deploy | `docker/atoms/docker-compose.yml`、`.github/workflows/deploy-atoms.yml` |
| Live e2e | `client/e2e/live/*.spec.ts` |

## 百炼请求

- URL：`${BAILIAN_API_BASE ?? 'https://dashscope.aliyuncs.com/compatible-mode/v1'}/chat/completions`
- Header：`Authorization: Bearer ${BAILIAN_API_KEY}`
- Body：`{ model, messages }`；files 轮次要求仅输出 JSON `{ "files": [{ "path", "content" }] }`

## 规则对照

- component-folder：无新 FE 页  
- 密钥：仅 atoms-api env  
- git-branch：`atoms-0009-bailian-harness` `--no-track origin/main`
