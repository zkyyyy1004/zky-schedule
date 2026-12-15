// 관리 페이지에서 '알림 보내기'로 저장하면 pushes 문서가 생기고, 이 함수가 알림 받기 누른 모든 기기에 보냄
const { onDocumentCreated } = require('firebase-functions/v2/firestore');
const { initializeApp } = require('firebase-admin/app');
const { getFirestore } = require('firebase-admin/firestore');
const { getMessaging } = require('firebase-admin/messaging');
initializeApp();

const DEAD = ['messaging/registration-token-not-registered', 'messaging/invalid-registration-token', 'messaging/invalid-argument'];

exports.sendPush = onDocumentCreated({ document: 'pushes/{id}', region: 'asia-northeast3' }, async e => {
  const { title, body } = e.data.data();
  const db = getFirestore();
  const tokens = (await db.collection('tokens').get()).docs.map(d => d.id);
  let sent = 0;
  for (let i = 0; i < tokens.length; i += 500) {
    const part = tokens.slice(i, i + 500);
    const r = await getMessaging().sendEachForMulticast({
      tokens: part,
      notification: { title: title || '즈키쿠 방송 일정', body },
      webpush: { fcmOptions: { link: 'https://zkyyyy1004.github.io/zky-schedule/' } }
    });
    sent += r.successCount;
    // 앱을 지웠거나 알림을 끈 기기는 목록에서 정리
    await Promise.all(r.responses.map((x, j) => !x.success && DEAD.includes(x.error?.code) ? db.doc('tokens/' + part[j]).delete() : null));
  }
  await e.data.ref.update({ sent });
});
