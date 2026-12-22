#!/bin/bash
# Cloud Shell에서 서버 기능 올리기: git clone https://github.com/zkyyyy1004/zky-schedule z;bash z/deploy.sh
cd "$(dirname "$0")" && git pull -q
# 처음 올릴 때 Firebase가 요구하는 기본 서비스 계정 권한
P=265201295298
for b in "service-$P@gcp-sa-pubsub.iam.gserviceaccount.com roles/iam.serviceAccountTokenCreator" "$P-compute@developer.gserviceaccount.com roles/run.invoker" "$P-compute@developer.gserviceaccount.com roles/eventarc.eventReceiver"; do set -- $b; gcloud projects add-iam-policy-binding zky-schedule --member=serviceAccount:$1 --role=$2 --condition=None -q >/dev/null && echo "ok $2"; done
(cd functions && npm i --silent --no-audit --no-fund)
npx -y firebase-tools@latest deploy --only functions --project zky-schedule --non-interactive --force 2>&1 | tail -30
