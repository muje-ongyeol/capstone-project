# capstone-project
AI 기반 문화유산 손상 진단 및 복원 이력관리 시스템

## 폴더 구조

| 폴더 | 내용 |
| --- | --- |
| `frontend/` | React · TypeScript |
| `backend/` | Spring Boot · Java 21 |
| `ai/` | Python · AI 모델 및 추론 서버 |
| `blockchain/` | Solidity · Hardhat |
| `shared/` | 여러 영역이 함께 쓰는 데이터 |
| `docs/` | 개발 및 설계 문서 |
| `infra/` | 인프라 및 배포 세부 설정 |
| `docker-compose.yml` | 로컬 DB와 블록체인 통합 실행 |

`docs/`에는 사람이 읽는 설명을, `shared/`에는 코드와 테스트에서 쓰는 파일을 둡니다.

| 하위 폴더 | 내용 |
| --- | --- |
| `shared/test-vectors/` | 정규화 및 해시 공통 테스트 데이터 |
| `shared/abi/` | 스마트컨트랙트 ABI (Hardhat 컴파일 결과에서 추출, 직접 수정하지 않음) |
| `shared/schemas/` | API 데이터 스키마 및 샘플 JSON |
| `docs/architecture/` | 시스템 구조, 데이터 흐름, ERD |
| `docs/api/` | API 명세 및 공통 응답 규칙 |
| `docs/specs/` | 정규화, 해시 등 공통 기술 규칙 |
| `docs/security/` | 보안 및 비밀값 관리 규칙 |
| `docs/adr/` | 기술적 의사결정과 그 이유 |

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

### 백엔드 실행

Java 21이 필요합니다. 로컬 DB를 먼저 실행한 뒤 `backend/`에서 실행해 주세요.

```sh
cd backend
./gradlew bootRun --args='--spring.profiles.active=local'  # 실행
./gradlew test                                             # 테스트 (로컬 DB 필요)
```

| 주소 | 내용 |
| --- | --- |
| `http://localhost:8080/swagger-ui.html` | Swagger |
| `http://localhost:8080/actuator/health` | 서버 상태 |

- `local`은 레포 최상위의 `.env`를 읽습니다. `dev`는 `.env`를 읽지 않으므로 `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, `RPC_URL`, `CHAIN_ID`를 환경변수로 전달해야 합니다.
- DB 구조는 `backend/src/main/resources/db/migration/`에 새 버전 파일을 추가해 변경합니다. 이미 적용된 파일은 수정하지 않습니다.
- 공통 응답 형식과 오류 코드는 [docs/api/common-response.md](docs/api/common-response.md)를 참고해 주세요.

## 협업 규칙

브랜치, 커밋, PR 규칙은 [CONTRIBUTING.md](CONTRIBUTING.md)를 참고해 주세요.
