import { Card, CardBody } from '../components';

export default function TripsPage() {
  return (
    <section className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Мої подорожі</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Створюйте маршрути, задавайте дати та контролюйте бюджет.
        </p>
      </div>
      <Card>
        <CardBody>Тут буде список подорожей та форма створення Trip (Крок 6).</CardBody>
      </Card>
    </section>
  );
}