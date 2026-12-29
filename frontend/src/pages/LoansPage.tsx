import PagePlaceholder from '../components/layout/PagePlaceholder.tsx'

export default function LoansPage() {
  return (
    <PagePlaceholder
      title="대여 이관"
      description="작품 대여를 등록하고, 대여 전·후 상태를 비교합니다."
      plans={[
        '대여 등록과 대여 조건 초안 확인·확정 (F5·F15)',
        '대여 전·후 비교 (F8)',
        '대여처 인수 확인 (F5)',
      ]}
    />
  )
}
