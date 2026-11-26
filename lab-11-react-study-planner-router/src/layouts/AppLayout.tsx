import { NavLink, Outlet, useNavigate } from 'react-router';
import Header from '../components/Header';
import { useAuth } from '../hooks/useAuth';
import './AppLayout.scss';

const getNavLinkClass = ({ isActive }: { isActive: boolean }) =>
  `app-layout__link ${isActive ? 'app-layout__link--active' : ''}`;

export default function AppLayout() {
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="app-layout">
      <div className="app-layout__container">
        <div className="app-layout__top">
          <Header />

          <nav className="app-layout__nav" aria-label="Головна навігація">
            <div className="app-layout__links">
              <NavLink to="/tasks" className={getNavLinkClass}>
                Tasks
              </NavLink>
              <NavLink to="/profile" className={getNavLinkClass}>
                Profile
              </NavLink>
            </div>

            <div className="app-layout__auth">
              {isAuthenticated ? (
                <>
                  <span className="app-layout__user">@{user?.username}</span>
                  <button type="button" onClick={handleLogout} className="app-layout__logout">
                    Logout
                  </button>
                </>
              ) : (
                <NavLink to="/login" className={getNavLinkClass}>
                  Login
                </NavLink>
              )}
            </div>
          </nav>
        </div>

        <main className="app-layout__content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
