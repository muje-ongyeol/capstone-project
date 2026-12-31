// 작품 목록 오른쪽: 고른 작품의 사진과 간단한 정보
import { Link } from 'react-router'
import type { ArtworkSummary } from '../../types/artwork.ts'
import { formatDate, formatPeriod } from '../../utils/date.ts'
import ArtworkPhoto from './ArtworkPhoto.tsx'
import ArtworkStatusText from './ArtworkStatusText.tsx'
import './ArtworkPreview.css'

export default function ArtworkPreview({ artwork }: { artwork: ArtworkSummary }) {
  const { loan } = artwork
  // toFixed(1): 98을 98.0으로 써서 소수점 자리를 맞춥니다.
  const size = `${artwork.widthCm.toFixed(1)} × ${artwork.heightCm.toFixed(1)} cm`

  return (
    <aside aria-label="선택한 작품" className="artwork-preview">
      <ArtworkPhoto artwork={artwork} />
      <h2>{artwork.title}</h2>
      <dl>
        <dt>작품 ID</dt>
        <dd>{artwork.artworkCode}</dd>
        <dt>시대</dt>
        <dd>{artwork.period}</dd>
        <dt>재질</dt>
        <dd>{artwork.material}</dd>
        <dt>크기</dt>
        <dd>{size}</dd>
        <dt>최근 기록</dt>
        <dd>{formatDate(artwork.lastRecordedOn)}</dd>
        <dt>상태</dt>
        <dd>
          <ArtworkStatusText artwork={artwork} />
        </dd>
        <dt>대여처</dt>
        <dd>{loan?.borrower ?? '없음'}</dd>
        <dt>대여 기간</dt>
        <dd>{loan ? formatPeriod(loan.startDate, loan.endDate) : '없음'}</dd>
        <dt>다음 할 일</dt>
        <dd>{artwork.nextTask ?? '없음'}</dd>
      </dl>
      <Link to={`/artworks/${artwork.id}`} className="btn btn--secondary btn--wide">
        상세 기록
      </Link>
    </aside>
  )
}
