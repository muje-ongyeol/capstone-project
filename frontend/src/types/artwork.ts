// 작품 데이터의 모양(타입)
// ⚠️ 가정한 부분: 이 파일 전체. 백엔드 응답 형식이 정해지면 여기부터 맞춥니다.

// 작품 형태
export type ArtworkFormat = 'HANGING_SCROLL' | 'HANDSCROLL' | 'FOLDING_SCREEN'

// 작품의 현재 상태
export type ArtworkStatus = 'IN_STORAGE' | 'ON_LOAN' | 'IN_TREATMENT'

// 서버는 영어 코드로 보내고, 화면에는 아래 한글을 보여 준다고 가정했습니다.
export const ARTWORK_FORMAT_LABEL: Record<ArtworkFormat, string> = {
  HANGING_SCROLL: '족자',
  HANDSCROLL: '두루마리',
  FOLDING_SCREEN: '병풍',
}

export const ARTWORK_STATUS_LABEL: Record<ArtworkStatus, string> = {
  IN_STORAGE: '보관 중',
  ON_LOAN: '대여 중',
  IN_TREATMENT: '보존처리 중',
}

// 이미지. 원본 크기(픽셀)를 같이 받으면 비율을 유지해서 보여 주기 쉽습니다.
export interface ArtworkImage {
  url: string
  width: number
  height: number
}

// 목록에서 보여 줄 만큼의 간단한 정보
export interface ArtworkSummary {
  id: string
  managementNumber: string // 관리번호
  title: string
  artist: string
  period: string // 시대
  format: ArtworkFormat
  status: ArtworkStatus
  image: ArtworkImage
}

// 상세 화면에서 보여 줄 정보 = 목록 정보 + 추가 정보
export interface ArtworkDetail extends ArtworkSummary {
  material: string // 재질
  heightCm: number
  widthCm: number
  institution: string // 소장 기관
  description: string
  registeredAt: string // 등록 시각 (ISO 8601 형식)
}

// 목록·검색 조건. 물음표(?)는 "없어도 된다"는 뜻입니다.
export interface ArtworkSearchParams {
  keyword?: string // 작품명, 작가, 관리번호에서 찾기
  format?: ArtworkFormat
}

// 목록 응답. 쪽 나누기(페이지)는 아직 없다고 가정했습니다.
export interface ArtworkListResponse {
  items: ArtworkSummary[]
  totalCount: number
}
