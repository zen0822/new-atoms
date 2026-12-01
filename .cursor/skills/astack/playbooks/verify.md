# verify

按该 req `tests.md` 验收。结果写回「执行记录」。不勾 AC（除非用户说收尾，那时走 `close.md`）。

## 步骤

1. 打开 `.specs/req/<spec-id>/tests.md`。
2. 逐条看 TEST：有 `command` 就跑；没有 → 标未跑，写清缺 `command`。
3. **环境**（本仓 Rush 单包）：
   - API：`cd server && rushx start`（或实现后的 dev）；大模型 mock 按 req 约定端口。
   - FE 端测：优先 `cd client && rushx test:e2e`（有脚本后再跑）；手测可用 `rushx dev`（:3000）。
   - 起服失败 → 相关 TEST 标未跑，写清命令。
4. 跑每条 `command`。把通过 / 失败 / 未跑追加进执行记录。
5. **截图**：仅当 TEST 写了 `shot` 才拍；产物放 `.tmp/astack-*/`（不进 Git）。
6. verify 收尾：能干净停自己拉起的进程就停；停不了就告诉用户端口还占着。

## `tests.md` 字段约定

```md
### TEST-00x：…

- type: unit | e2e | api-live | shot | manual
- covers: ["AC-00x"]
- command: …
- shot: .tmp/astack-…/key.png # 写了才拍
```
