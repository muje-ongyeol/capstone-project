// 쪽을 나눠서 주는 목록 응답의 공통 모양 (API 명세의 페이지네이션)
export interface Page<T> {
  items: T[]
  page: number // 0쪽부터
  size: number // 한 쪽에 몇 개인지
  totalElements: number // 전체 개수
  totalPages: number
}
