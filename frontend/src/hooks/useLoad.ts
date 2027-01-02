// 화면이 열릴 때 데이터를 불러오는 공통 도구
// data가 null이고 failed가 false면 아직 불러오는 중입니다.
// load에는 항상 같은 함수(예: getDashboard)를 넣어야 합니다. 매번 새로 만든 함수를 넣으면 계속 다시 불러옵니다.
import { useEffect, useState } from 'react'

export function useLoad<T>(load: () => Promise<T>) {
  const [data, setData] = useState<T | null>(null)
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let ignore = false // 화면을 떠난 뒤에 도착한 응답은 무시합니다.
    load().then(
      (result) => {
        if (!ignore) setData(result)
      },
      (error) => {
        console.error(error)
        if (!ignore) setFailed(true)
      },
    )
    return () => {
      ignore = true
    }
  }, [load, attempt])

  function retry() {
    setFailed(false)
    setAttempt(attempt + 1)
  }

  return { data, failed, retry }
}
