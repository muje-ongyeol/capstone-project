import PagePlaceholder from '../components/layout/PagePlaceholder.tsx'

export default function ArtworksPage() {
  return (
    <PagePlaceholder
      title="작품 관리"
      description="소장 서화를 등록·검색하고, 작품별 보존 이력을 확인합니다."
      plans={[
        '작품 목록·검색·등록 (F1)',
        '작품 상세와 이력 타임라인, 기록별 검증됨 표시 (F1·F4)',
      ]}
    />
  )
}
