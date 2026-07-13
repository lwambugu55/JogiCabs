import { useState } from 'react'
import { NavLink } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { initialsOf } from '../lib/format'

const navLinkStyle = ({ isActive }: { isActive: boolean }) => ({
  color: isActive ? '#145C30' : '#5f5e5e',
  textDecoration: 'none',
  fontWeight: isActive ? 700 : 600,
  fontSize: 12,
  letterSpacing: '0.08em',
})

const mobileLinkStyle = ({ isActive }: { isActive: boolean }) => ({
  color: isActive ? '#145C30' : '#1b1c1c',
  textDecoration: 'none',
  fontWeight: isActive ? 700 : 600,
  fontSize: 14,
  padding: '14px 20px',
})

export default function Header() {
  const { auth } = useAuth()
  const [menuOpen, setMenuOpen] = useState(false)
  const closeMenu = () => setMenuOpen(false)

  return (
    <header
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 40,
        background: '#fbf9f9',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 clamp(16px, 4vw, 40px)',
        height: 64,
        gap: 16,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 4, flexShrink: 0 }}>
        <button
          aria-label="Menu"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((v) => !v)}
          style={{
            background: 'none',
            border: 'none',
            padding: 6,
            cursor: 'pointer',
            display: 'flex',
            color: '#1b1c1c',
            flexShrink: 0,
          }}
        >
          <span className="msi" style={{ fontSize: 24 }}>
            {menuOpen ? 'close' : 'menu'}
          </span>
        </button>
        <NavLink to="/" end style={{ display: 'flex', alignItems: 'center' }}>
          <img
            src="/logo-full.png?v=3"
            alt="JogiCabs"
            style={{ height: 52, width: 'auto', display: 'block', borderRadius: 8 }}
          />
        </NavLink>
      </div>
      <nav
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 'clamp(20px, 4vw, 40px)',
          flexWrap: 'wrap',
          position: 'absolute',
          left: '50%',
          transform: 'translateX(-50%)',
        }}
      >
        <NavLink to="/" end style={navLinkStyle}>
          BOOK
        </NavLink>
        <NavLink to="/trips" style={navLinkStyle}>
          TRIPS
        </NavLink>
        <NavLink to="/profile" style={navLinkStyle}>
          PROFILE
        </NavLink>
      </nav>
      {auth ? (
        <NavLink
          to="/profile"
          style={{ display: 'flex', alignItems: 'center', gap: 8, textDecoration: 'none', flexShrink: 0 }}
        >
          <div
            style={{
              width: 32,
              height: 32,
              borderRadius: '50%',
              background: '#1f5c34',
              color: '#dcefe0',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 700,
              fontSize: 12,
            }}
          >
            {initialsOf(auth.user.name)}
          </div>
        </NavLink>
      ) : (
        <NavLink
          to="/auth"
          style={{
            textDecoration: 'none',
            padding: '9px 22px',
            borderRadius: 9999,
            fontWeight: 600,
            fontSize: 12,
            letterSpacing: '0.05em',
            color: '#ffffff',
            background: '#145C30',
            flexShrink: 0,
          }}
        >
          Login
        </NavLink>
      )}

      {menuOpen && (
        <>
          <div
            onClick={closeMenu}
            style={{ position: 'fixed', inset: '64px 0 0 0', background: 'rgba(20,24,22,0.3)', zIndex: 39 }}
          />
          <div
            style={{
              position: 'absolute',
              top: 64,
              left: 0,
              right: 0,
              background: '#ffffff',
              borderBottom: '1px solid #e3e2e2',
              boxShadow: '0 12px 24px rgba(0,0,0,0.08)',
              zIndex: 41,
              display: 'flex',
              flexDirection: 'column',
              padding: '8px 0',
            }}
          >
            <NavLink to="/" end onClick={closeMenu} style={mobileLinkStyle}>
              Book
            </NavLink>
            <NavLink to="/trips" onClick={closeMenu} style={mobileLinkStyle}>
              Trips
            </NavLink>
            <NavLink to="/profile" onClick={closeMenu} style={mobileLinkStyle}>
              Profile
            </NavLink>
          </div>
        </>
      )}
    </header>
  )
}
