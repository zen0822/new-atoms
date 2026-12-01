# feature

完成一个已定 AC 的 req：按规格落码，用 `tests.md` 守住边界，不扩需求、不改 AC。

## 步骤

1. 定 `spec-id`（当前分支或用户给出的）。读：
   - `.specs/req/<spec-id>/requirements.md`
   - `tsd.md`、`plan.md`、`tests.md`（若有）
2. **对齐** — 列 AC ↔ TEST 映射。AC 无 TEST 或无 `command` → 先补或标未跑原因，不要 silent 漂。
3. 对照仓库规则（`.cursor/rules` 若有）；跨函数边界先定数据形状 / 落点再写码。
4. 把 `plan.md` 的 T-xxx 抄进待办。
5. 落代码（或派 `generalPurpose`）。kickoff 第一行：  
   `Read <astack 绝对路径>/worker.md before anything else.`
6. 核对 diff 后 **立刻进入 `verify.md`**，不要等用户再说跑测。

## 不是什么

- 不是自由开产品需求（那是改 `.specs`）。
- 不是单独的「只审不写」——那种用 `review.md`。
