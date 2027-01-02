// 상단 메뉴 한 칸. children이 있으면 아래에 검은 하위 메뉴가 열립니다.
// 마우스는 올리면, 키보드는 Tab으로 오면, 휴대폰은 누르면 열립니다.
import { useEffect, useId, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router'

export interface MenuItem {
  to: string
  label: string
  children?: { to: string; label: string }[]
}

export default function NavItem({ to, label, children }: MenuItem) {
  const { pathname } = useLocation()
  const [open, setOpen] = useState(false)
  const boxRef = useRef<HTMLDivElement>(null)
  const touched = useRef(false) // 방금 손가락으로 눌렀는지
  const subId = useId()

  // 열려 있을 때 메뉴 바깥을 누르거나 Esc 키를 누르면 닫습니다.
  useEffect(() => {
    if (!open) return
    const onPointerDown = (e: PointerEvent) => {
      if (!boxRef.current?.contains(e.target as Node)) setOpen(false)
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  if (!children) {
    return (
      <div className="app-nav__item">
        {/* NavLink는 지금 보고 있는 화면의 메뉴에 'active' 클래스를 붙여 줍니다.
            end: 주소가 정확히 '/'일 때만 대시보드를 선택된 것으로 봅니다. */}
        <NavLink to={to} end={to === '/'}>
          {label}
        </NavLink>
      </div>
    )
  }

  // 하위 메뉴의 화면(예: 빌린 작품)을 보고 있어도 위 메뉴(대여)를 선택된 것으로 봅니다.
  const active = children.some((c) => pathname === c.to || pathname.startsWith(`${c.to}/`))

  return (
    <div
      ref={boxRef}
      className="app-nav__item"
      onPointerEnter={(e) => e.pointerType === 'mouse' && setOpen(true)}
      onPointerLeave={(e) => e.pointerType === 'mouse' && setOpen(false)}
      onFocus={(e) => e.target.matches(':focus-visible') && setOpen(true)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setOpen(false)}
    >
      <Link
        to={to}
        className={active ? 'active' : undefined}
        aria-current={active ? 'page' : undefined}
        aria-expanded={open}
        aria-controls={subId}
        onPointerDown={(e) => {
          touched.current = e.pointerType !== 'mouse'
        }}
        onClick={(e) => {
          // 휴대폰에는 '올리기'가 없어서, 누르면 이동하지 않고 하위 메뉴를 여닫습니다.
          if (touched.current) {
            e.preventDefault()
            setOpen(!open)
          }
          touched.current = false
        }}
      >
        {label}
      </Link>
      <div id={subId} className={open ? 'app-subnav app-subnav--open' : 'app-subnav'}>
        {children.map((c) => (
          <NavLink key={c.to} to={c.to} onClick={() => setOpen(false)}>
            {c.label}
          </NavLink>
        ))}
      </div>
    </div>
  )
}
