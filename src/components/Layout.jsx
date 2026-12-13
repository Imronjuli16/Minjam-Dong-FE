import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth.jsx';

export default function Layout() {
  const { session, logout, isAdmin } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login');
  }

  return (
    <>
      <header className="navbar">
        <div className="container nav-inner">
          <Link to="/" className="brand">
            Minjam<span>dong</span>
          </Link>
          <nav className="nav-links">
            {isAdmin ? (
              <NavLink to="/admin">Kelola Pinjaman</NavLink>
            ) : (
              <>
                <NavLink to="/loans" end>
                  Pinjaman Saya
                </NavLink>
                <NavLink to="/loans/new">Ajukan Pinjaman</NavLink>
              </>
            )}
          </nav>
          <div className="nav-user">
            <span className="user-email">{session.email}</span>
            <span className={`badge ${isAdmin ? 'primary' : 'info'}`}>{session.role}</span>
            <button className="btn small ghost" onClick={handleLogout}>
              Keluar
            </button>
          </div>
        </div>
      </header>
      <main className="container page">
        <Outlet />
      </main>
    </>
  );
}
