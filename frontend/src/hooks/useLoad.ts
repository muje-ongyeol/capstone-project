// 화면이 열릴 때 데이터를 불러오는 공통 도구
// data가 null이고 failed가 false면 아직 불러오는 중입니다.
// load가 바뀌면 다시 불러옵니다. 그동안 data에는 이전 내용이 남아 있어 화면이 깜빡이지 않습니다.
// 조건을 넣은 함수는 useCallback으로 감싸야 합니다. 그냥 넣으면 끝없이 다시 불러옵니다.
import { useEffect, useState } from 'react'

export function useLoad<T>(load: () => Promise<T>) {
  const [data, setData] = useState<T | null>(null)
  const [error, setError] = useState<unknown>(null) // 실패한 이유. 실패하지 않았으면 null
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let ignore = false // 화면을 떠난 뒤에 도착한 응답은 무시합니다.
    load().then(
      (result) => {
        if (ignore) return
        setData(result)
        setError(null)
      },
      (reason) => {
        console.error(reason)
        if (!ignore) setError(reason)
      },
    )
    return () => {
      ignore = true
    }
  }, [load, attempt])

  function retry() {
    setData(null)
    setError(null)
    setAttempt(attempt + 1)
  }

  return { data, failed: error !== null, error, retry }
}
