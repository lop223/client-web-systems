import { Link } from 'react-router';
import './NotFoundPage.scss';

export default function NotFoundPage() {
  return (
    <section className="not-found" aria-labelledby="not-found-heading">
      <p className="not-found__code">404</p>
      <h2 id="not-found-heading" className="not-found__title">
        Сторінку не знайдено
      </h2>
      <p className="not-found__text">
        Перевірте правильність адреси або поверніться до списку навчальних завдань.
      </p>
      <Link to="/tasks" className="not-found__link">
        Повернутися до завдань
      </Link>
    </section>
  );
}
