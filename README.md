# capstone-project
AI 기반 문화유산 손상 진단 및 복원 이력관리 시스템

## 폴더 구조

| 폴더 | 내용 |
| --- | --- |
| `frontend/` | React · TypeScript |
| `backend/` | Spring Boot · Java 21 |
| `ai/` | Python · AI 모델 및 추론 서버 |
| `blockchain/` | Solidity · Hardhat |
| `docs/` | 개발 문서 및 API 설계 |
| `infra/` | Docker 및 인프라 설정 |

## 개발 환경

- Node.js `22.24.0` / npm `10.9.9`

Node.js 버전은 `.nvmrc`에 적혀 있습니다. `nvm`을 쓴다면 레포 폴더에서 실행해 주세요.

```sh
nvm install
node -v   # v22.24.0
npm -v    # 10.9.9
```

### 로컬 DB와 블록체인 실행

Docker Desktop을 켠 뒤 레포 최상위 폴더에서 실행해 주세요.

```sh
cp .env.example .env          # 처음 한 번만. DB_PASSWORD에 로컬용 비밀번호 입력
docker compose up -d --build  # 실행
docker compose ps             # 상태 확인
docker compose logs -f        # 로그 확인
docker compose down           # 종료
```

| 서비스 | 주소 |
| --- | --- |
| PostgreSQL (pgvector) | `localhost:5432`, DB 이름 `ongyeol` |
| Hardhat RPC | `http://localhost:8545` |

- DB 데이터는 종료해도 남습니다. `docker compose down -v`를 실행하면 모두 삭제됩니다.
- 로컬 블록체인은 재시작하면 초기화되므로 컨트랙트를 다시 배포해야 합니다.

## 협업 규칙

브랜치, 커밋, PR 규칙은 [CONTRIBUTING.md](CONTRIBUTING.md)를 참고해 주세요.
