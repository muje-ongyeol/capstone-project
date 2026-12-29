import PagePlaceholder from '../components/layout/PagePlaceholder.tsx'

export default function RecordsPage() {
  return (
    <PagePlaceholder
      title="기록 작성"
      description="컨디션 리포트·정밀조사·보존처리 기록을 작성하고 확정합니다."
      plans={[
        '이미지 업로드와 해시 고정 상태 표시 (F10)',
        'AI 손상 영역 검수·수정·승인 후 지갑 서명으로 확정 (F11)',
        '정밀조사·보존처리 기록 등록 (F3)',
      ]}
    />
  )
}
