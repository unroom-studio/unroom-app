# UNROOM

iOS와 Android용 방탈출 게임입니다. React Native, Expo, TypeScript를 사용합니다.

## 개발 방식

- 최신 `main`에서 `feature/이슈번호-설명` 또는 `fix/이슈번호-설명` 브랜치를 만듭니다.
- 공통 게임 로직과 테마별 장면, 퍼즐 데이터를 구분합니다.
- PR에는 iOS와 Android에서 확인한 동작과 미확인 항목을 기록합니다.
- 앱에 포함되는 `EXPO_PUBLIC_` 변수에는 비밀 키를 넣지 않습니다.
