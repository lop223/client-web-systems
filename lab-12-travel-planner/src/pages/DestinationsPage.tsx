import { Card, CardBody } from "../components";

export default function DestinationsPage() {
  return (
    <section className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Каталог напрямків</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Оберіть країну для перегляду погоди та планування подорожі.
        </p>
      </div>
      <Card>
        <CardBody>
          Тут буде каталог країн із пошуком, фільтрами та пагінацією (Крок 3).
        </CardBody>
      </Card>
    </section>
  );
}
