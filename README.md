# 즈키쿠 방송 일정

- 팬 페이지: https://zkyyyy1004.github.io/zky-schedule/
- 관리 페이지: https://zkyyyy1004.github.io/zky-schedule/admin.html (즈키 구글 계정만 저장 가능)

## 1. GitHub에 올리기
1. GitHub에서 새 저장소 `zky-schedule` 만들기 (Public)
2. 이 폴더의 파일을 전부 올리기 (`icons`, `functions` 폴더 포함)
3. 저장소 Settings → Pages → Branch를 `main` / `/ (root)`로 → Save

## 2. 나만 저장하게 잠그기 (꼭 해야 함)
1. 관리 페이지에 들어가서 구글 로그인 → 아무거나 고치고 **저장**
2. "저장 권한이 없어요"와 함께 **내 UID**가 나오면 복사
3. Firebase 콘솔 → Firestore Database → **규칙** 탭
4. `firestore.rules` 내용을 통째로 붙여넣고, `OWNER_UID`를 복사한 UID로 바꾸고 → **게시**
5. 관리 페이지에서 다시 저장 → "저장했어요!"가 뜨면 끝

규칙을 게시하기 전에는 팬 페이지에 "일정을 못 불러왔어요"가 나와요. 정상이에요.

## 3. 푸시 알림 (선택)
1. Firebase 콘솔 → 프로젝트 설정 → **클라우드 메시징** → 웹 푸시 인증서 → **키 쌍 생성**
2. 나온 키를 `common.js`의 `VAPID = ''` 따옴표 안에 넣고 GitHub에 다시 올리기 → 팬 페이지에 "알림 받기" 버튼이 생김
3. Firebase 요금제를 **Blaze**로 업그레이드 (예산 알림 1,000원 정도 걸어두기)
4. PC에 Node.js 설치 후 이 폴더에서:
   ```
   npm install -g firebase-tools
   firebase login
   cd functions && npm install && cd ..
   firebase deploy --only functions
   ```
5. 관리 페이지에서 **알림 보내기** 체크 → 멘트 쓰고 저장하면 알림이 가요

아이폰은 사파리에서 공유 → 더보기 → **홈 화면에 추가** 후 그 앱에서 "알림 받기"를 눌러야 알림이 와요 (iOS 16.4 이상).
