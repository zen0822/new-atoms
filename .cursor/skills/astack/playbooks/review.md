# review

**只审不写**：对照 AC 找验收缺口。不落码。

日常走 `feature` 时已在落码前做完 AC ↔ TEST 对齐；本 playbook 仅当用户明确「先别写，只看测漏」或收尾前再扫覆盖时使用。

1. 读 `requirements.md` 的 AC 与 `tests.md` 的 TEST。
2. 列 AC ↔ TEST 映射。
3. 只报两类：
   - 某条 TEST 的 `command` 跑失败（附命令与摘要）；
   - AC 有覆盖缺口：无对应 TEST，或有 TEST 无 `command`。
4. 需要级联 / 库级证明时，等用户点名 `/blast-radius`，不要默认开。
5. 不改代码、不改 AC；缺口交给用户决定是补测还是开 feature。
