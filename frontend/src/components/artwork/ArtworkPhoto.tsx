// 작품 사진: 검은 바탕 가운데에 자르지 않고 원본 비율로 보여 줍니다.
import { useState } from 'react'
import './ArtworkPhoto.css'

interface ArtworkPhotoProps {
  url: string | null // 사진이 없으면 null
  title: string
  brokenText?: string // 사진을 그릴 수 없을 때의 문구
}

export default function ArtworkPhoto({
  url,
  title,
  brokenText = '사진을 불러오지 못함',
}: ArtworkPhotoProps) {
  const [brokenUrl, setBrokenUrl] = useState<string | null>(null) // 불러오지 못한 사진 주소

  if (!url) return <div className="artwork-photo-empty">사진 없음</div>
  if (url === brokenUrl) return <div className="artwork-photo-empty">{brokenText}</div>

  return (
    <div className="artwork-photo">
      {/* key: 다른 작품을 고르면 이전 사진이 잠깐 남지 않게 새로 그립니다. */}
      <img key={url} src={url} alt={title} onError={() => setBrokenUrl(url)} />
    </div>
  )
}
