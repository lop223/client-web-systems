import './Header.scss';

const Header = () => {
  return (
    <header className="header">
      <div className="header__badge">Навчальний трекер</div>
      <h1 className="header__title">Study Planner</h1>
      <p className="header__subtitle">Керуйте навчальними завданнями, дедлайнами та пріоритетами</p>
    </header>
  );
};

export default Header;
