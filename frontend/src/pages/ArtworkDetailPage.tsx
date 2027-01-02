// 05 작품 상세와 이력
import { useCallback, type ReactNode } from 'react'
import { Link, useParams } from 'react-router'
import { getArtwork } from '../api/artworks.ts'
import { ApiError } from '../api/client.ts'
import ArtworkHistory from '../components/artwork/ArtworkHistory.tsx'
import ArtworkPhoto from '../components/artwork/ArtworkPhoto.tsx'
import InfoList from '../components/InfoList.tsx'
import PageTitle from '../components/layout/PageTitle.tsx'
import LoadError from '../components/LoadError.tsx'
import { useLoad } from '../hooks/useLoad.ts'
import {
  ARTWORK_CATEGORY_LABEL,
  ARTWORK_MATERIAL_LABEL,
  ARTWORK_STATUS_LABEL,
  type ArtworkDetail,
} from '../types/artwork.ts'
import { DAMAGE_TYPE_LABEL, reportTitle, type LatestConditionReport } from '../types/report.ts'
import { EMPTY_TEXT, formatRatio, formatSize, sortDamages } from '../utils/artwork.ts'
import { formatDate } from '../utils/date.ts'
import './ArtworkDetailPage.css'

export default function ArtworkDetailPage() {
  const artworkId = Number(useParams().artworkId)
  // 주소의 번호가 숫자가 아니면 서버에 묻지 않습니다.
  if (!Number.isInteger(artworkId)) return <ArtworkNotFound />
  // key: 다른 작품으로 옮기면 이전 작품의 내용이 남지 않게 새로 그립니다.
  return <ArtworkContent key={artworkId} artworkId={artworkId} />
}

function ArtworkContent({ artworkId }: { artworkId: number }) {
  const load = useCallback(() => getArtwork(artworkId), [artworkId])
  const { data: artwork, failed, error, retry } = useLoad(load)

  if (error instanceof ApiError && error.code === 'ARTWORK_NOT_FOUND') return <ArtworkNotFound />
  if (failed)
    return (
      <Frame title="작품 상세">
        <LoadError message="작품을 불러오지 못했습니다." onRetry={retry} />
      </Frame>
    )
  if (!artwork)
    return (
      <Frame title="작품 상세">
        <p role="status">불러오는 중입니다.</p>
      </Frame>
    )

  return (
    <Frame
      title={artwork.title}
      actions={
        <>
          <Link to={`/artworks/${artworkId}/records/new`} className="btn btn--secondary">
            조사 · 처리 등록
          </Link>
          <Link to="/loans/new" className="btn btn--secondary">
            대여 등록
          </Link>
          <Link to={`/artworks/${artworkId}/reports/new`} className="btn btn--primary">
            컨디션 리포트 작성
          </Link>
        </>
      }
    >
      <div className="columns columns--flip">
        <div className="panel-stack">
          <ArtworkInfo artwork={artwork} />
          <LatestReport report={artwork.latestConditionReport} />
        </div>
        <ArtworkHistory artworkId={artworkId} />
      </div>
    </Frame>
  )
}

// 불러오는 중, 실패, 완료 화면에 똑같이 들어가는 제목
function Frame(props: { title: string; actions?: ReactNode; children: ReactNode }) {
  return (
    <div className="page">
      <PageTitle parent="작품" parentTo="/artworks" title={props.title} actions={props.actions} />
      {props.children}
    </div>
  )
}

function ArtworkNotFound() {
  return (
    <Frame title="작품 상세">
      <p>작품을 찾을 수 없습니다.</p>
      <Link to="/artworks" className="btn btn--secondary">
        작품 목록
      </Link>
    </Frame>
  )
}

function ArtworkInfo({ artwork }: { artwork: ArtworkDetail }) {
  return (
    <section aria-label="기본 정보" className="panel">
      <ArtworkPhoto url={artwork.thumbnailUrl} title={artwork.title} />
      <div className="artwork-detail__info">
        <InfoList
          items={[
            ['소장품 번호', artwork.managementNumber],
            ['상태', ARTWORK_STATUS_LABEL[artwork.status]],
            ['작가', artwork.artist ?? EMPTY_TEXT],
            ['시대', artwork.era ?? EMPTY_TEXT],
            ['분류', ARTWORK_CATEGORY_LABEL[artwork.category]],
            ['바탕재', artwork.material ? ARTWORK_MATERIAL_LABEL[artwork.material] : EMPTY_TEXT],
            ['크기', formatSize(artwork.widthCm, artwork.heightCm)],
            ['설명', artwork.description ?? EMPTY_TEXT],
          ]}
        />
      </div>
    </section>
  )
}

function LatestReport({ report }: { report: LatestConditionReport | null }) {
  return (
    <section className="panel">
      <div className="panel__head">
        <h2 className="panel__title">최근 상태</h2>
      </div>
      {report ? (
        <InfoList
          items={[
            [
              '리포트',
              <Link key="report" to={`/reports/${report.reportId}`}>
                {reportTitle(report.reportType)}
              </Link>,
            ],
            ['확정', formatDate(report.confirmedAt)],
            ...(report.damageSummary.length > 0
              ? sortDamages(report.damageSummary).map((damage): [string, string] => [
                  DAMAGE_TYPE_LABEL[damage.type],
                  formatRatio(damage.areaRatio),
                ])
              : [['손상', '없음'] as [string, string]]),
          ]}
        />
      ) : (
        <p className="artwork-detail__empty">확정한 리포트가 없습니다.</p>
      )}
    </section>
  )
}
