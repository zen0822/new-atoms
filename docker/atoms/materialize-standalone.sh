#!/usr/bin/env bash
# Rush/pnpm 下 Next standalone 的 node_modules 常是指向 common/temp 的相对软链。
# 打进镜像前在 CI（仍能解析到 store）里落成真实文件。
set -euo pipefail

ROOT="${1:-client/.next/standalone}"
NM="${ROOT}/node_modules"

if [[ ! -d "${NM}" ]]; then
  echo "no node_modules under ${ROOT}; skip"
  exit 0
fi

# 自深到浅替换软链，避免父目录先被替换导致子路径失效
mapfile -d '' links < <(find "${NM}" -type l -print0 | sort -z -r)
for link in "${links[@]}"; do
  [[ -z "${link}" ]] && continue
  target="$(readlink -f "${link}")"
  rm -f "${link}"
  if [[ -d "${target}" ]]; then
    mkdir -p "${link}"
    # -h：解引用源树里的软链，拷成真实文件
    tar -C "${target}" -chf - . | tar -C "${link}" -xf -
  else
    cp -L "${target}" "${link}"
  fi
  echo "materialized ${link}"
done

node -e "process.chdir(process.argv[1]); require('next'); console.log('next ok')" "${ROOT}"
