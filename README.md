# 42Stat-Backend

> 이 저장소는 [42Statistics/42Stat-Backend](https://github.com/42Statistics/42Stat-Backend)의 포크입니다.
> 42경산(캠퍼스 69)에서 운영하기 위해 수정했으며, 원본 README는 아래에 그대로 두었습니다.

## 42경산 포크 변경점

- 캠퍼스 ID를 `69`(42경산), 코알리숑 ID를 `454~457`로 변경
- AWS Secrets Manager 없이 `LOCAL` 모드로 실행 가능하도록 변경 (`AWS_*_SECRET_ID`는 없으면 더미 값 사용)
- `LOCAL_CORS_ORIGIN` 환경변수로 CORS 허용 origin 추가
- GraphQL Playground / Apollo Sandbox와 에러 스택 트레이스는 기본 비활성 (`ENABLE_STACKTRACE=true`일 때만 활성)
- 멀티 스테이지 `Dockerfile`로 변경 (빌드 결과만 포함한 `node:18-alpine` 이미지)
- `promo`, `landing` 등 일부 모델과 서비스 수정 (자세한 내용은 커밋 기록 참고)

---

42Stat Backend repository
