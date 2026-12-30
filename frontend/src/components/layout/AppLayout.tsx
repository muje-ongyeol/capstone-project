// 공통 레이아웃: 모든 화면 위에 똑같이 보이는 상단 메뉴 + 아래 내용 영역
import { Link, NavLink, Outlet } from 'react-router'
import { currentUser } from '../../api/mock/currentUser.ts'
import './AppLayout.css'

// 상단 메뉴 목록. 메뉴를 추가·변경할 때는 여기만 고치면 됩니다.
const MENU = [
  { to: '/', label: '대시보드' },
  { to: '/artworks', label: '작품' },
  { to: '/loans', label: '대여' },
  { to: '/verify', label: '검증' },
]

export default function AppLayout() {
  return (
    <>
      <header className="app-header">
        <div className="app-header__inner">
          <div className="app-header__brand">
            <Link to="/" className="app-logo">
              온결
              <span lang="en" className="app-logo__en">
                ON-GYEOL
              </span>
            </Link>
          </div>

          <nav aria-label="주 메뉴" className="app-nav">
            {MENU.map((item) => (
              // NavLink는 지금 보고 있는 화면의 메뉴에 'active' 클래스를 붙여 줍니다.
              // end: 주소가 정확히 '/'일 때만 대시보드를 선택된 것으로 봅니다.
              <NavLink key={item.to} to={item.to} end={item.to === '/'}>
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* TODO: 로그인 화면(01)을 만들면 로그인 안 한 사람에게는 '로그인' 버튼을 보여 줍니다. */}
          <div className="app-header__user">
            <span>{currentUser.institution}</span>
            <span aria-hidden="true" className="app-header__divider" />
            <span>{currentUser.name}</span>
          </div>
        </div>
      </header>

      {/* Outlet: 주소에 맞는 화면(작품, 검증 등)이 이 자리에 들어갑니다. */}
      <main className="app-main">
        <Outlet />
      </main>
    </>
  )
}
