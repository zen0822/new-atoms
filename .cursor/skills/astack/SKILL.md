---
name: astack
description: >-
  atoms 代理工作流：按 .specs 交付 feature（完成 req AC + tests.md 守界）、bugfix、verify、收尾。
  真源为 requirements.md 与 tests.md 的 command（bugfix 例外见 playbook）。
  用于 /astack、完成 req、修缺陷、按 tests.md 验收、收尾结案。
disable-model-invocation: true
---

# astack

产品真源是仓库根下 `.specs/`。本技能调度 **feature / bugfix / verify / review / close**；不擅自改 AC。

本技能目录的绝对路径记为 `$ASTACK`。派子代理时 kickoff 第一行必须是：

`Read $ASTACK/worker.md before anything else.`

## Non-negotiables

- **feature / verify / review / close**：先定 `spec-id`。缺省用当前分支名（如 `atoms-0001-project-create-api`）；对不上就停。
- **feature** 真源顺序：`requirements.md` → 仓库规则（若有）→ `tsd.md` / `plan.md`；落码前做 AC ↔ TEST 对齐。
- **verify**（及 feature 收尾进 verify）：只跑该 req `tests.md` 里每条 TEST 的 `command`。没有 `command` 标未跑。禁止为验收另写复现、另开工作区翻 `node_modules`。
- **bugfix**：以现象与运行时证据为准；有 `spec-id` 则挂上并跑相关 `command`。详见 `playbooks/bugfix.md`。
- 没说提交 / 开 PR / 合并 / 部署就不要做。
- 用户说收尾、结案、可以合了（含「测试过了，准备合并」「提交并创建 PR 合并」）→ **先** `playbooks/close.md`（勾 AC / tasks / roadmap / context），再谈 commit / PR；禁止只合代码不收尾规划文件。

## Autonomy

- 可逆改动直接做。
- 停：强推共享分支、部署、删数据、以及上面那条 git 闸。
- bugfix 若有多套架构方案 → **列方案停等用户选**，再改。

## Subagents

- 写代码默认 **`generalPurpose`**。
- kickoff 第一行：`Read <本技能绝对路径>/worker.md before anything else.`
- 验收默认主对话自己跑 `command`。

## Playbooks

| 用户意图 | playbook |
| --- | --- |
| 完成某 req（落码 + 守界） | `playbooks/feature.md` |
| 修缺陷 | `playbooks/bugfix.md` |
| 只跑测 / 验收 | `playbooks/verify.md` |
| 只审不写（AC↔TEST 缺口） | `playbooks/review.md` |
| 收尾 | `playbooks/close.md` |

**feature 做完自动进 verify**。

## 用法

```text
/astack feature atoms-0001。AC 已定。
/astack bugfix …
/astack verify
/astack review
/astack close
```
