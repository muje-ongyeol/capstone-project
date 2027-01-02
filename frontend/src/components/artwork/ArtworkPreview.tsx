// 작품 목록 오른쪽: 고른 작품의 사진과 요약. 목록에 없는 정보가 있어서 상세 API를 부릅니다.
import { useCallback } from 'react'
import { Link } from 'react-router'
import { getArtwork } from '../../api/artworks.ts'
import { useLoad } from '../../hooks/useLoad.ts'
import {
  ARTWORK_CATEGORY_LABEL,
  ARTWORK_MATERIAL_LABEL,
  type ArtworkDetail,
} from '../../types/artwork.ts'
import { DAMAGE_TYPE_LABEL } from '../../types/report.ts'
import { EMPTY_TEXT, formatRatio, formatSize, sortDamages } from '../../utils/artwork.ts'
import InfoList from '../InfoList.tsx'
import LoadError from '../LoadError.tsx'
import ArtworkPhoto from './ArtworkPhoto.tsx'
import './ArtworkPreview.css'

export default function ArtworkPreview({ artworkId }: { artworkId: number }) {
  const load = useCallback(() => getArtwork(artworkId), [artworkId])
  const { data: artwork, failed, retry } = useLoad(load)

  return (
    <aside aria-label="고른 작품" className="panel artwork-preview">
      {failed ? (
        <LoadError message="작품 정보를 불러오지 못했습니다." onRetry={retry} />
      ) : artwork ? (
        <>
          <ArtworkPhoto url={artwork.thumbnailUrl} title={artwork.title} />
          <h2 className="panel__title">{artwork.title}</h2>
          <InfoList
            items={[
              ['소장품 번호', artwork.managementNumber],
              ['분류', ARTWORK_CATEGORY_LABEL[artwork.category]],
              ['바탕재', artwork.material ? ARTWORK_MATERIAL_LABEL[artwork.material] : EMPTY_TEXT],
              ['크기', formatSize(artwork.widthCm, artwork.heightCm)],
              ['최근 손상', damageText(artwork)],
              ['기록', `${artwork.recordCount}건`],
            ]}
          />
          <Link to={`/artworks/${artwork.artworkId}`} className="btn btn--secondary">
            상세 기록
          </Link>
        </>
      ) : (
        <p role="status">불러오는 중입니다.</p>
      )}
    </aside>
  )
}

// 박락 0.9%, 찢김 0.2%
function damageText({ latestConditionReport: report }: ArtworkDetail) {
  if (!report) return EMPTY_TEXT // 확정한 리포트가 아직 없음
  if (report.damageSummary.length === 0) return '없음'
  return sortDamages(report.damageSummary)
    .map((damage) => `${DAMAGE_TYPE_LABEL[damage.type]} ${formatRatio(damage.areaRatio)}`)
    .join(', ')
}
