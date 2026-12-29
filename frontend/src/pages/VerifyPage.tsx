import PagePlaceholder from '../components/layout/PagePlaceholder.tsx'

export default function VerifyPage() {
  return (
    <PagePlaceholder
      title="검증"
      description="로그인 없이, 가지고 있는 기록 파일이 블록체인에 고정된 원본과 같은지 확인합니다."
      plans={['파일 해시(SHA-256)를 브라우저에서 계산해 체인 값과 비교 (F12)']}
    />
  )
}
