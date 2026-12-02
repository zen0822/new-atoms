# 已确定 req 总表

状态仅允许：`待排期` | `待开发` | `开发中` | `已交付` | `搁置`

| 勾选 | req-id | spec-id | slug | 里程碑 | 状态 | 摘要 |
| --- | --- | --- | --- | --- | --- | --- |
| [x] | `atoms-0000` | `atoms-0000-repo-scaffold` | `repo-scaffold` | M1 | 已交付 | Rush + client/components/server 可编译壳 |
| [x] | `atoms-0001` | `atoms-0001-project-create-api` | `project-create-api` | M1 | 已交付 | Prisma + create/get；编排两 LLM mock |
| [x] | `atoms-0002` | `atoms-0002-home-create-fe` | `home-create-fe` | M1 | 已交付 | 首页提交 → create → `/p/:id` |
| [x] | `atoms-0004` | `atoms-0004-workspace-shell-fe` | `workspace-shell-fe` | M1 | 已交付 | 工作区左右栏；代码/预览；接 get；外观对齐官网 chat/Editor |
| [x] | `atoms-0005` | `atoms-0005-message-send-api` | `message-send-api` | M1 | 已交付 | message.send + 落库；复用管道 |
| [x] | `atoms-0006` | `atoms-0006-workspace-send-fe` | `workspace-send-fe` | M1 | 已交付 | 工作区发送与刷新 |
| [x] | `atoms-0007` | `atoms-0007-message-quote-api` | `message-quote-api` | M1 | 已交付 | send 可选 quote；落库与 mock |
| [x] | `atoms-0008` | `atoms-0008-quote-ask-fe` | `quote-ask-fe` | M1 | 已交付 | 划词浮层、引用条、气泡展示 |
| [x] | `atoms-0009` | `atoms-0009-bailian-harness` | `bailian-harness` | M1 | 已交付 | 百炼真模型接入 harness；deploy 注 Key；live 冒烟；顶栏抽屉工作区列表 |

说明：`project.get` 并入 `atoms-0001`，不单开 0003。工作区抽屉列表并入 0009 同分支交付（原拟 0010）。
