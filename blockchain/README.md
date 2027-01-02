# 온결 블록체인

온결의 스마트컨트랙트를 개발하는 Hardhat 3 프로젝트입니다.

## 폴더 구조

| 경로 | 내용 |
| --- | --- |
| `contracts/` | 스마트컨트랙트(`.sol`)와 Solidity 테스트(`.t.sol`) |
| `test/` | TypeScript 테스트 |
| `ignition/modules/` | 배포 모듈 |
| `scripts/` | 실행 스크립트 |

`Counter` 파일은 Hardhat 기본 예제입니다. 첫 컨트랙트를 추가할 때 삭제합니다.

## 실행 방법

`blockchain/` 폴더에서 실행합니다.

```sh
npm ci                # 의존성 설치
npx hardhat compile   # 컴파일
npx hardhat test      # 전체 테스트
```

로컬 블록체인은 레포 최상위 폴더에서 Docker Compose로 실행합니다. 방법은 [최상위 README](../README.md)를 참고하세요.

## 주의 사항

Sepolia 배포에 쓰는 `SEPOLIA_RPC_URL`과 `SEPOLIA_PRIVATE_KEY`는 Git에 올리지 않습니다.
