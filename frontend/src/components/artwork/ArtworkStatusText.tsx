// 작품 상태 글자. 기록이 체인 값과 다르면 상태 대신 빨간 '해시 불일치'를 보여 줍니다.
import { ARTWORK_STATUS_LABEL, type ArtworkSummary } from '../../types/artwork.ts'
import './ArtworkStatusText.css'

export default function ArtworkStatusText({ artwork }: { artwork: ArtworkSummary }) {
  if (artwork.hashMismatch) return <span className="artwork-mismatch">해시 불일치</span>
  return ARTWORK_STATUS_LABEL[artwork.status]
}
