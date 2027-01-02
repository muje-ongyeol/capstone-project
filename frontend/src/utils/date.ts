// 날짜를 화면에 맞게 바꾸는 함수들. 날짜는 'YYYY-MM-DD' 형식으로 받습니다.

const DAY_MS = 24 * 60 * 60 * 1000

// 2026-12-18 → 2026.12.18. 뒤에 시각이 붙어 있으면(2026-12-18T10:00:00+09:00) 날짜만 씁니다.
export function formatDate(date: string) {
  return date.slice(0, 10).replaceAll('-', '.')
}

// 2026.11.02 – 2026.12.18
export function formatPeriod(startDate: string, endDate: string) {
  return `${formatDate(startDate)} – ${formatDate(endDate)}`
}

// from부터 to까지 며칠인지. to가 더 이르면 음수
export function daysBetween(from: string, to: string) {
  return Math.round((Date.parse(to) - Date.parse(from)) / DAY_MS)
}

// 남은 날: 23일 / 오늘 / 3일 지남
export function formatDaysLeft(today: string, date: string) {
  const days = daysBetween(today, date)
  if (days === 0) return '오늘'
  return days > 0 ? `${days}일` : `${-days}일 지남`
}

// 가까운 날은 오늘·어제, 나머지는 12월 19일
export function formatRecentDate(date: string, today: string) {
  const daysAgo = daysBetween(date, today)
  if (daysAgo === 0) return '오늘'
  if (daysAgo === 1) return '어제'
  const [, month, day] = date.split('-').map(Number)
  return `${month}월 ${day}일`
}
