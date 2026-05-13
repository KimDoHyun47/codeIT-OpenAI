import { NavLink, Outlet } from 'react-router-dom';

const linkStyle = ({ isActive }) => ({
  padding: '8px 14px',
  borderRadius: 8,
  textDecoration: 'none',
  fontSize: 15,
  fontWeight: 500,
  color: 'var(--text-h)',
  border: '1px solid transparent',
  background: isActive ? 'var(--accent-bg)' : 'transparent',
  borderColor: isActive ? 'var(--accent-border)' : 'transparent',
});

export default function Layout() {
  return (
    <>
      <header
        style={{
          padding: '12px 20px',
          borderBottom: '1px solid var(--border)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 12,
          flexWrap: 'wrap',
        }}
      >
        <NavLink to="/" end style={linkStyle}>
          스트리밍 채팅
        </NavLink>
        <NavLink to="/reviews" style={linkStyle}>
          리뷰 분석
        </NavLink>
      </header>
      <main style={{ flex: 1 }}>
        <Outlet />
      </main>
    </>
  );
}
