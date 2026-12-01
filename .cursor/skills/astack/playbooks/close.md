# close

用户说了收尾 / 结案 / 可以合了（含「测试过了，准备合并」）才走本 playbook。

同一轮改完下列文件，**先给出 diff**。用户没说提交就不要 commit。

| 文件 | 改什么 |
| --- | --- |
| `.specs/req/<spec-id>/requirements.md` | AC 勾上；可加 `status: delivered` |
| `.specs/req/<spec-id>/plan.md` | 已完成的 T-xxx 勾上 |
| `.specs/planning/tasks.md` | 勾选列 `[x]`，状态 **已交付** |
| `.specs/planning/roadmap.md` | 该行 **✅ 已交付**（若有） |
| `.specs/development/context.md` | 「建议开工」改到下一条 |

本 req `tests.md` 里已有通过记录时，不要为了收尾重跑测试。
