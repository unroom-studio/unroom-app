# 계정 연결

개발 빌드에서 카카오, Apple, Google을 Supabase Auth의 OAuth 제공자로 사용한다. 게스트 플레이에는 환경 변수가 필요 없다.

1. Supabase Auth에서 사용하는 각 공급자만 활성화한다. 각 공급자 콘솔에 해당 프로젝트의 Auth callback URL을 등록한다. 카카오는 이메일 동의 권한과 OpenID Connect 설정을 확인한다. Apple은 Services ID 및 키 만료일을 관리한다.
2. Supabase Redirect URLs에 정확히 `unroom://auth/callback`을 등록한다. 이메일 인증 후 안내될 Site URL도 소유한 도메인으로 설정한다.
3. 로컬 .env에 EXPO_PUBLIC_SUPABASE_URL 및 EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY (sb_publishable_ 접두사)를 지정한다. 서비스 역할 키나 공급자 secret은 앱에 넣지 않는다.
4. Expo Go 대신 스킴을 포함하는 iOS/Android 개발 빌드로 제공자별 인증, 취소, 재시작, 로그아웃을 확인한다. 실제 배포 전 앱 식별자와 서명, 이용약관, 개인정보 처리방침 및 회원 탈퇴 절차가 필요하다.

진행 정보는 사용자 ID별로 기기에 자동 저장한다. EXPO_PUBLIC_UNROOM_API_URL에 배포된 저장 서버의 HTTPS 원점을 지정하면 내 정보 → 저장 데이터 관리에서 백업 및 복원을 선택할 수 있다. 서버 설정은 unroom-server의 DEPLOY.md를 참고한다. 계정을 바꿔도 게스트 기록을 덮어쓰지 않는다. 유료 프로젝트 생성이나 스토어 배포는 이 코드에 포함되지 않는다.

## 계정 복구 및 이메일

- Supabase의 Reset Password 메일 템플릿에 `{{ .Token }}`을 포함한다. 앱에서 일회용 인증번호를 입력하면 메모리 전용 세션이 코드를 확인하고 비밀번호를 변경한 뒤 세션을 종료한다. 메인 계정으로 자동 진입하지 않는다.
- 닉네임은 가입 시 사용자 메타데이터의 nickname에 담고 새 기기의 프로필 초기값으로만 사용한다. 권한 판정에는 사용하지 않는다.
- 인증 설정이 없는 빌드는 게스트로 시작한다. 운영 빌드는 release-check를 통과해야 한다.
