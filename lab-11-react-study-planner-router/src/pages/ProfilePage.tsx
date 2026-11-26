import { useNavigate } from 'react-router';
import { useAuth } from '../hooks/useAuth';
import './ProfilePage.scss';

export default function ProfilePage() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  if (!user) {
    return null;
  }

  return (
    <section className="profile-page" aria-labelledby="profile-heading">
      <div className="profile-page__header">
        <div className="profile-page__identity">
          {user.image && (
            <img
              src={user.image}
              alt={`${user.firstName} ${user.lastName}`}
              className="profile-page__avatar"
            />
          )}
          <div>
            <h2 id="profile-heading" className="profile-page__title">
              {user.firstName} {user.lastName}
            </h2>
            <p className="profile-page__username">@{user.username}</p>
          </div>
        </div>

        <span className="profile-page__status">
          {isAuthenticated ? 'Авторизований' : 'Не авторизований'}
        </span>
      </div>

      <dl className="profile-page__details">
        <div className="profile-page__detail">
          <dt className="profile-page__term">Username</dt>
          <dd className="profile-page__value">{user.username}</dd>
        </div>

        <div className="profile-page__detail">
          <dt className="profile-page__term">Email</dt>
          <dd className="profile-page__value">{user.email}</dd>
        </div>

        <div className="profile-page__detail">
          <dt className="profile-page__term">Статус сесії</dt>
          <dd className="profile-page__value">
            {isAuthenticated ? 'Активна сесія (Bearer token)' : 'Гість'}
          </dd>
        </div>
      </dl>

      <div className="profile-page__actions">
        <button type="button" onClick={handleLogout} className="profile-page__logout">
          Logout
        </button>
      </div>
    </section>
  );
}
