### 4.1 PR 작성 기준

- **PR 제목:** `[<타입>] <변경 요약>`
  - 예: `[Feature] 쿠폰 발급 API 추가`, `[Bugfix] 로그인 리다이렉트 무한루프 수정`
  - `<타입>` 권장값: `Feature`, `Bugfix`, `Hotfix`, `Release`, `Refactor`, `Docs`, `Chore`
- 한글·영문 모두 허용하되, 변경 의도가 한눈에 드러나도록 작성한다.
- **PR 본문 템플릿 항목:**
  - **변경 내용:** 무엇을 왜 바꿨는지 간단히 기술
  - **연결 Project ID:** 관련 SDD 프로젝트 ID(해당 시)
  - **테스트 결과:** 로컬/CI 검증 방법 및 결과 (스크린샷·로그 포함 가능)
  - **참고 사항:** 영향 범위, 관련 문서·이슈 링크 등 (필요 시)
- **AI 작성 표식 금지:** 커밋 메시지·PR 본문에 AI 작성 표식(`Co-Authored-By`, `🤖 Generated with ...` 등)을 넣지 않는다 (`git-conventions.md`).
