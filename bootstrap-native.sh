#!/usr/bin/env bash
set -eu
root="$(cd "$(dirname "$0")" && pwd)"
tmp=$(mktemp -d)
cd "$tmp"
npx @react-native-community/cli@20 init TripareDogBreeds --version 0.84.1 --skip-install
for folder in android ios; do test ! -e "$root/$folder"; cp -R "TripareDogBreeds/$folder" "$root/"; done
