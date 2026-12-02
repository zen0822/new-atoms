# 里程碑

## M1 主路径可演示

**目标**：免登录走通「开项目 → 工作区 → 再改 → 划词」；刷新仍在；HTTPS 可测。

**本版 req**（均来自 `tasks.md`）：0000、0001、0002、0004、0005、0006、0007、0008、0009。

### M1 里程碑概览

| req | 状态 |
| --- | --- |
| `atoms-0000` | ✅ 已交付 |
| `atoms-0001` | ✅ 已交付 |
| `atoms-0002` | ✅ 已交付 |
| `atoms-0004` | ✅ 已交付 |
| `atoms-0005` | ✅ 已交付 |
| `atoms-0006` | ✅ 已交付 |
| `atoms-0007` | ✅ 已交付 |
| `atoms-0008` | ✅ 已交付 |
| `atoms-0009` | ✅ 已交付 |

**完成标准**

- 上述 req AC 勾完、`tests.md` command 全绿  
- 根 README §2.1 主路径可点；§2.3 四行有有效位置  
- 部署 `/new-atoms`，冒烟记入自测  

**建议顺序**

1. 0000 Rush 三包壳  
2. 0004 FE 壳（fixture）∥ 0001 API create+get  
3. 0002 FE 接 create  
4. 0005 API send → 0006 FE send  
5. 0007 API quote → 0008 FE 划词  
6. 0009 百炼真模型 + deploy Key + live 冒烟  
7. verify → 部署 → 回填 README 在线链接  
