import { Card, CardBody } from '../components';

export default function SavedPage() {
  return (
    <section className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Збережені місця</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Ваш персональний список бажаних напрямків (Wishlist).
        </p>
      </div>
      <Card>
        <CardBody>Тут будуть збережені напрямки з Zustand persistence (Крок 5).</CardBody>
      </Card>
    </section>
  );
}