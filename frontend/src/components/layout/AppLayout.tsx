// 공통 레이아웃: 모든 화면 위에 똑같이 보이는 상단 메뉴 + 아래 내용 영역
import { Link, NavLink, Outlet } from 'react-router'

// 상단 메뉴 목록. 메뉴를 추가·변경할 때는 여기만 고치면 됩니다.
const MENU = [
  { to: '/artworks', label: '작품 관리' },
  { to: '/loans', label: '대여 이관' },
  { to: '/records', label: '기록 작성' },
  { to: '/verify', label: '검증' },
]

export default function AppLayout() {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-border bg-surface">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center gap-x-10 px-6">
          <Link to="/artworks" className="py-4 text-xl font-bold text-primary">
            온결
          </Link>

          <nav aria-label="주 메뉴" className="-mb-px flex gap-6 overflow-x-auto">
            {MENU.map((item) => (
              // NavLink는 지금 보고 있는 화면의 메뉴인지(isActive) 알려 줍니다.
              // 선택된 메뉴는 대표 색 + 밑줄로 표시합니다.
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  'whitespace-nowrap border-b-2 py-4 ' +
                  (isActive
                    ? 'border-primary font-semibold text-primary'
                    : 'border-transparent text-muted hover:text-foreground')
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>

      {/* Outlet: 주소에 맞는 화면(작품 관리, 검증 등)이 이 자리에 들어갑니다. */}
      <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-8">
        <Outlet />
      </main>
    </div>
  )
}
