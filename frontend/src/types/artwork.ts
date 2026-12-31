// 작품 데이터의 모양(타입)
// ⚠️ 가정한 부분: 이 파일 전체. 백엔드 응답 형식이 정해지면 여기부터 맞춥니다.

// 작품 형태
export type ArtworkFormat = 'HANGING_SCROLL' | 'HANDSCROLL' | 'FOLDING_SCREEN' | 'ALBUM' | 'OTHER'

// 작품의 현재 상태
export type ArtworkStatus =
  | 'IN_STORAGE'
  | 'PREPARING_LOAN'
  | 'ON_LOAN'
  | 'CHECKING_RETURN'
  | 'IN_TREATMENT'

// 서버는 영어 코드로 보내고, 화면에는 아래 한글을 보여 준다고 가정했습니다.
export const ARTWORK_FORMAT_LABEL: Record<ArtworkFormat, string> = {
  HANGING_SCROLL: '족자',
  HANDSCROLL: '두루마리',
  FOLDING_SCREEN: '병풍',
  ALBUM: '화첩',
  OTHER: '기타',
}

// 적힌 순서대로 작품 목록의 상태 버튼에 나옵니다.
export const ARTWORK_STATUS_LABEL: Record<ArtworkStatus, string> = {
  IN_STORAGE: '수장 중',
  PREPARING_LOAN: '반출 준비',
  ON_LOAN: '대여 중',
  CHECKING_RETURN: '반입 확인',
  IN_TREATMENT: '보존처리 중',
}

// 이미지. 원본 크기(픽셀)를 같이 받으면 비율을 유지해서 보여 주기 쉽습니다.
export interface ArtworkImage {
  url: string
  width: number
  height: number
}

// 목록과, 목록 옆의 선택한 작품 칸에서 보여 줄 정보
export interface ArtworkSummary {
  id: string // 주소에 쓰는 값
  artworkCode: string // 화면의 '작품 ID'. 온결이 붙이는 번호 (예: OG-2024-0012)
  accessionNumber: string // 소장번호. 소장 기관이 원래 쓰던 번호
  title: string
  artist: string
  period: string // 시대
  format: ArtworkFormat
  material: string // 재질
  widthCm: number
  heightCm: number
  status: ArtworkStatus
  hashMismatch: boolean // true면 기록이 체인 값과 다름 → 상태 대신 '해시 불일치'
  lastRecordedOn: string // 최근 기록 날짜 (YYYY-MM-DD)
  loan: ArtworkLoan | null // 지금 진행 중인 대여. 없으면 null
  nextTask: string | null // 다음 할 일. 없으면 null
  image: ArtworkImage | null // 사진이 없으면 null
}

export interface ArtworkLoan {
  borrower: string // 대여처
  startDate: string
  endDate: string
}

// 상세 화면에서 보여 줄 정보 = 목록 정보 + 추가 정보
export interface ArtworkDetail extends ArtworkSummary {
  institution: string // 소장 기관
  description: string
  registeredAt: string // 등록 시각 (ISO 8601 형식)
}

// 목록·검색 조건. 물음표(?)는 "없어도 된다"는 뜻입니다.
export interface ArtworkSearchParams {
  keyword?: string // 작품명, 작품 ID, 소장번호에서 찾기
  status?: ArtworkStatus
  page?: number // 0부터 시작 (API 제안서 기준)
  size?: number // 한 쪽에 보여 줄 개수
}

export interface ArtworkListResponse {
  items: ArtworkSummary[]
  page: number
  size: number
  totalElements: number // 조건에 맞는 작품 수
  totalPages: number
  // 검색어에 맞는 작품의 상태별 개수. 어떤 상태를 골랐는지와는 상관없습니다.
  statusCounts: Record<ArtworkStatus, number>
}
