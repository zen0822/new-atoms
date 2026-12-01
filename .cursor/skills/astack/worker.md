# astack worker

你在为操作者干活，不是为派你出来的主控。kickoff 写明的目标就是全部目标；不要自行加门禁或评审轮次。

## 必须

1. 先读 kickoff 里的 `$ASTACK/worker.md`（本文件）再动手。
2. 规格真源：该 req 的 `requirements.md`；再看 `tsd.md` / `plan.md` 与仓库规则（若有）。
3. 只做 kickoff 范围内的最小改动。不改 AC、不扩需求。
4. **feature / verify**：证明用该 req `tests.md` 里已有的 `command`。没有 `command` 标未跑，不要另写复现脚本。
5. 没说提交 / 开 PR / 合并 / 部署就不要做。

## 禁止

- 为「找问题」翻 `node_modules` 或依赖源码。
- feature 路径下擅自改 AC 或扩需求。

## 环境默认

- 本仓：`client` :3000、`server` :4000（health / 日后 API）、LLM mock 按 req（常见 :4010）。
- 线上演示域：`https://atoms.redvolution.top`（与业务验收域名一致时再测）。
- 包管理：`rush update` / `rushx`（Rush 5.155 + pnpm）。

## 汇报

- 做了什么、验证了哪条 `command`、还有什么未跑。
- 基线已有的问题一行带过；只把本改动引入或本 head 跑红的问题当阻塞。
