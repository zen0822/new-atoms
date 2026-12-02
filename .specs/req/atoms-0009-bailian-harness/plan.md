# Plan：atoms-0009-bailian-harness

## 本 spec 类型

- [x] **Full**

## 方案概述

对齐 kun/xiezhi 百炼协议：atoms-api 进程内 `Authorization: Bearer $BAILIAN_API_KEY` 调  
`{BAILIAN_API_BASE}/chat/completions`（默认 dashscope compatible-mode）。  
保留 harness「chat → files」语义；files 实现为带 system+instruction+现有 files 的第二次 chat，解析 JSON。  
产品路径**删除** keyword / HTTP mock LLM；单测用进程内 stub `LlmClient`。

## 规则对照

- git-branch：功能分支 `--no-track origin/main`
- 密钥：仅服务端 env；不进 client / 镜像层
- 依赖：本 req 不新增 npm 包（用原生 fetch）

## 任务拆解（Tasks）

- [x] T-001：`resolveLlmConfig` + Bailian `LlmClient`（model env + files JSON）（DoD：AC-001–004）
- [x] T-002：`createAppContext` 仅百炼；缺 Key 失败可辨；单测 stub（DoD：AC-002–003）
- [x] T-003：单测假 fetch 覆盖 bailian chat/files 与 JSON 解析（DoD：AC-003–004、AC-006）
- [x] T-004：compose + deploy 注入 `BAILIAN_API_KEY`；`.env.example`（DoD：AC-005）
- [x] T-005：`e2e/live` 冒烟骨架 + tests.md；无 Key skip（DoD：AC-007）
- [x] T-006：跑 mock 单测/端测守回归（DoD：AC-006）
- [x] T-007：`project.list` + 顶栏抽屉（首页/工作区可点进项目）（DoD：AC-008）

## 风险与回滚

- JSON 偶发损坏 → 截 ```json``` + 校验 path/content；失败 `LLM_FAILED`
- 线上忘注 Key → 明确 fallback mock 或启动报错（bailian 模式缺 Key 抛可区分错误）
