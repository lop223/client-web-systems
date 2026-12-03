import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CalendarPlus,
  Clock,
  Coins,
  Globe2,
  Languages,
  MapPin,
  Maximize2,
  Users,
} from 'lucide-react';
import { Badge, Button, Card, CardBody, StateFeedback } from '../components';
import { useDestinationQuery } from '../features/destinations/useDestinationsQuery';
import { SaveDestinationButton } from '../features/saved/SaveDestinationButton';
import { WeatherForecastWidget } from '../features/weather/WeatherForecastWidget';
import { formatNumber } from '../shared/lib/formatters';

export default function DestinationDetailPage() {
  const { code } = useParams<{ code: string }>();
  const { data: destination, isLoading, isError, error, refetch } = useDestinationQuery(code);

  return (
    <section className="space-y-6">
      <div>
        <Link to="/destinations" className="inline-block">
          <Button variant="ghost" size="sm" leftIcon={<ArrowLeft className="h-4 w-4" />}>
            Назад до каталогу
          </Button>
        </Link>
      </div>

      {isLoading && (
        <StateFeedback
          status="loading"
          title="Завантаження інформації про напрямок..."
          description={`Отримуємо деталі для коду ${code?.toUpperCase()}.`}
        />
      )}

      {isError && (
        <StateFeedback
          status="error"
          title="Не вдалося завантажити напрямок"
          description={
            error instanceof Error ? error.message : 'Перевірте правильність коду країни.'
          }
          onRetry={() => void refetch()}
          action={
            <Link to="/destinations">
              <Button variant="secondary" size="sm">
                Повернутися до каталогу
              </Button>
            </Link>
          }
        />
      )}

      {!isLoading && !isError && destination && (
        <>
          <Card className="overflow-hidden">
            <div className="grid grid-cols-1 lg:grid-cols-12">
              <div className="relative min-h-56 bg-slate-100 lg:col-span-5 dark:bg-slate-800">
                {destination.flagUrl ? (
                  <img
                    src={destination.flagUrl}
                    alt={`Прапор ${destination.name}`}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-sm text-slate-400">
                    Зображення відсутнє
                  </div>
                )}
              </div>

              <CardBody className="flex flex-col justify-between gap-6 lg:col-span-7">
                <div className="space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="mb-2 flex flex-wrap items-center gap-2">
                        <Badge variant="info">{destination.region}</Badge>
                        {destination.subregion !== 'Не вказано' && (
                          <Badge>{destination.subregion}</Badge>
                        )}
                        <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-xs text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                          {destination.id} / {destination.alpha2Code}
                        </span>
                      </div>
                      <h1 className="text-3xl font-bold tracking-tight">{destination.name}</h1>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <SaveDestinationButton destinationId={destination.id} variant="button" />
                      <Link to={`/trips?destination=${destination.id}`}>
                        <Button leftIcon={<CalendarPlus className="h-4 w-4" />}>
                          Спланувати подорож
                        </Button>
                      </Link>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
                    <div className="flex items-center gap-2.5 text-slate-600 dark:text-slate-300">
                      <MapPin className="h-4 w-4 shrink-0 text-sky-600 dark:text-sky-400" />
                      <span>
                        Столиця: <strong>{destination.capital}</strong>
                      </span>
                    </div>

                    <div className="flex items-center gap-2.5 text-slate-600 dark:text-slate-300">
                      <Users className="h-4 w-4 shrink-0 text-sky-600 dark:text-sky-400" />
                      <span>
                        Населення: <strong>{formatNumber(destination.population)}</strong>
                      </span>
                    </div>

                    <div className="flex items-center gap-2.5 text-slate-600 dark:text-slate-300">
                      <Maximize2 className="h-4 w-4 shrink-0 text-sky-600 dark:text-sky-400" />
                      <span>
                        Площа: <strong>{formatNumber(destination.area)} км²</strong>
                      </span>
                    </div>

                    <div className="flex items-center gap-2.5 text-slate-600 dark:text-slate-300">
                      <Coins className="h-4 w-4 shrink-0 text-sky-600 dark:text-sky-400" />
                      <span>
                        Валюта: <strong>{destination.currencyLabel}</strong>
                      </span>
                    </div>

                    <div className="flex items-center gap-2.5 text-slate-600 dark:text-slate-300">
                      <Languages className="h-4 w-4 shrink-0 text-sky-600 dark:text-sky-400" />
                      <span>
                        Мови:{' '}
                        <strong>
                          {destination.languages.length > 0
                            ? destination.languages.join(', ')
                            : 'Не вказано'}
                        </strong>
                      </span>
                    </div>

                    <div className="flex items-center gap-2.5 text-slate-600 dark:text-slate-300">
                      <Clock className="h-4 w-4 shrink-0 text-sky-600 dark:text-sky-400" />
                      <span>
                        Часовий пояс:{' '}
                        <strong>{destination.timezones[0] ?? 'Не вказано'}</strong>
                      </span>
                    </div>
                  </div>
                </div>

                {destination.borders.length > 0 && (
                  <div className="border-t border-slate-100 pt-4 dark:border-slate-800">
                    <div className="mb-2 flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                      <Globe2 className="h-3.5 w-3.5" />
                      <span>Сусідні країни (перехід по динамічному маршруту):</span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {destination.borders.map((borderCode) => (
                        <Link key={borderCode} to={`/destinations/${borderCode}`}>
                          <Badge
                            variant="default"
                            className="cursor-pointer transition-colors hover:bg-sky-100 hover:text-sky-700 dark:hover:bg-sky-900/50 dark:hover:text-sky-300"
                          >
                            {borderCode}
                          </Badge>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </CardBody>
            </div>
          </Card>

          <WeatherForecastWidget
            destinationId={destination.id}
            destinationName={destination.name}
            coordinates={destination.coordinates}
          />
        </>
      )}
    </section>
  );
}