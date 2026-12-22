#!/bin/bash
# Cloud Shell에서 서버 기능 올리기: git clone https://github.com/zkyyyy1004/zky-schedule z;bash z/deploy.sh
cd "$(dirname "$0")" && git pull -q
(cd functions && npm i --silent --no-audit --no-fund)
npx -y firebase-tools@latest deploy --only functions --project zky-schedule --non-interactive --force 2>&1 | tail -30
