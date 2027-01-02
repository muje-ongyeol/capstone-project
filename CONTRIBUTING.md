# 협업 규칙

## 작업 순서

1. Issue를 만듭니다. (Feature / Bug / Task 템플릿 중 선택)
2. 최신 `main`에서 브랜치를 만듭니다.
3. 작업 후 커밋하고 push합니다.
4. PR을 올리고 본문에 `Closes #이슈번호`를 적습니다.
5. CI 검사가 모두 통과하면 PR 작성자가 직접 `main`에 병합합니다. 확인이 필요한 변경은 팀원에게 리뷰를 요청합니다.

```bash
git switch main
git pull
git switch -c feat/backend-artwork
# 작업 및 커밋 후
git push -u origin feat/backend-artwork
```

`main`에는 직접 push하지 않습니다.

## 브랜치 이름

`종류/영역-기능` 형식의 영어 소문자로 씁니다.

| 종류 | 용도 | 예시 |
| --- | --- | --- |
| `feat` | 기능 개발 | `feat/backend-auth`, `feat/ai-segmentation` |
| `fix` | 버그 수정 | `fix/hash-mismatch` |
| `docs` | 문서 | `docs/api-specification` |
| `chore` | 환경 설정 | `chore/project-setup` |

## 커밋 메시지

`type(scope): description` 형식으로 씁니다. scope는 `frontend`, `backend`, `ai`, `blockchain`, `api` 등이며, 전체에 해당하면 생략합니다.

| Type | 의미 |
| --- | --- |
| `feat` | 새로운 기능 추가 |
| `fix` | 버그 수정 |
| `docs` | 문서 작성 및 수정 |
| `style` | 코드 포맷 수정 |
| `refactor` | 기능 변경 없는 구조 개선 |
| `test` | 테스트 추가 및 수정 |
| `chore` | 환경 설정 및 패키지 관리 |
| `ci` | CI/CD 설정 |
| `build` | 빌드 시스템 변경 |

```text
feat(backend): implement artwork registration API
fix(blockchain): resolve previous hash mismatch
chore: initialize development environment
```

## 폴더

- 각자 담당 영역의 폴더 안에서 작업합니다.
- 다른 영역의 파일이나 공통 파일(`.gitignore`, `infra/` 등)을 바꿀 때는 먼저 팀원에게 공유합니다.

## 올리면 안 되는 것

- **민감 정보**: 지갑 개인 키, 복구 구문, DB 비밀번호, API Key (비공개 레포여도 금지)
  - 실제 값은 각자의 `.env`에만 두고, 새 변수가 생기면 `.env.example`에 이름만 추가합니다.
  - 실수로 올렸다면 팀에 바로 알리고 키를 폐기한 뒤 새로 발급합니다. 파일을 지워도 Git 기록에는 남습니다.
- **대용량 파일**: AI 모델 가중치, 학습 데이터셋
  - 외부 저장소에 올리고 링크를 문서에 남깁니다.
