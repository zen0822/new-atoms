# TSD：atoms-0001-project-create-api

## 数据模型

- Project：id、createdAt  
- Message：id、projectId、role（user|assistant）、content、quote（Json?）、createdAt  
- ProjectFile：projectId + path 唯一；content、updatedAt  

## create 时序

```text
client → project.create(prompt)
  → BEGIN
  → insert Project
  → insert user Message
  → POST /v1/chat/completions
  → insert assistant Message
  → POST /v1/files
  → upsert ProjectFile(s)
  → COMMIT
  → return Project bundle
```

## get

按 id include messages、files；无行 → NOT_FOUND。

## 规则对照

- 出站仅 mock 大模型；业务库为真  
- 契约字段与 `architecture/api.yaml` 同步  
