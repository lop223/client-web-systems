import {
  Cloud,
  CloudFog,
  CloudLightning,
  CloudRain,
  CloudSnow,
  Droplets,
  Sun,
  Thermometer,
  Wind,
} from 'lucide-react';
import { Card, CardBody, CardHeader, StateFeedback } from '../../components';
import { formatShortWeekday } from '../../shared/lib/formatters';
import type { Coordinates } from '../destinations/types';
import type { WeatherConditionKind } from './types';
import { useWeatherForecastQuery } from './useWeatherForecastQuery';
import { getWeatherMeta } from './WeatherCodes';

interface WeatherForecastWidgetProps {
  destinationId: string;
  destinationName: string;
  coordinates: Coordinates | null;
}

function WeatherIcon({
  kind,
  className = 'h-6 w-6',
}: {
  kind: WeatherConditionKind;
  className?: string;
}) {
  switch (kind) {
    case 'clear':
      return <Sun className={`${className} text-amber-500`} />;
    case 'fog':
      return <CloudFog className={`${className} text-slate-400`} />;
    case 'rain':
      return <CloudRain className={`${className} text-sky-500`} />;
    case 'snow':
      return <CloudSnow className={`${className} text-cyan-400`} />;
    case 'storm':
      return <CloudLightning className={`${className} text-violet-500`} />;
    case 'cloudy':
    default:
      return <Cloud className={`${className} text-slate-500 dark:text-slate-400`} />;
  }
}

export function WeatherForecastWidget({
  destinationId,
  destinationName,
  coordinates,
}: WeatherForecastWidgetProps) {
  const { data, isLoading, isError, error, refetch } = useWeatherForecastQuery(
    destinationId,
    coordinates,
  );

  if (!coordinates) {
    return (
      <StateFeedback
        status="empty"
        title="Немає координат для прогнозу"
        description={`Для напрямку "${destinationName}" API не надало географічних координат.`}
      />
    );
  }

  if (isLoading) {
    return (
      <StateFeedback
        status="loading"
        title="Завантаження прогнозу погоди..."
        description={`Отримуємо дані Open-Meteo для ${destinationName}.`}
      />
    );
  }

  if (isError) {
    return (
      <StateFeedback
        status="error"
        title="Не вдалося завантажити погоду"
        description={
          error instanceof Error ? error.message : 'Сталася помилка під час запиту до Open-Meteo.'
        }
        onRetry={() => void refetch()}
      />
    );
  }

  if (!data) return null;

  const currentMeta = getWeatherMeta(data.current.weatherCode);

  return (
    <Card>
      <CardHeader className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-lg font-semibold">Прогноз погоди — {destinationName}</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Дані Open-Meteo · Часовий пояс: {data.timezone}
          </p>
        </div>
      </CardHeader>

      <CardBody className="space-y-6">
        {/* Поточна погода */}
        <div className="flex flex-col justify-between gap-4 rounded-xl bg-sky-50/70 p-4 sm:flex-row sm:items-center dark:bg-sky-950/30">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white shadow-xs dark:bg-slate-900">
              <WeatherIcon kind={currentMeta.kind} className="h-8 w-8" />
            </div>
            <div>
              <div className="text-3xl font-bold tracking-tight">
                {data.current.temperature > 0 ? `+${data.current.temperature}` : data.current.temperature}°C
              </div>
              <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
                {currentMeta.label}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4 text-xs sm:gap-6">
            <div className="flex items-center gap-2">
              <Thermometer className="h-4 w-4 text-sky-600 dark:text-sky-400" />
              <div>
                <p className="text-slate-500 dark:text-slate-400">Відчувається</p>
                <p className="font-semibold">{data.current.apparentTemperature}°C</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Droplets className="h-4 w-4 text-sky-600 dark:text-sky-400" />
              <div>
                <p className="text-slate-500 dark:text-slate-400">Вологість</p>
                <p className="font-semibold">{data.current.humidity}%</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Wind className="h-4 w-4 text-sky-600 dark:text-sky-400" />
              <div>
                <p className="text-slate-500 dark:text-slate-400">Вітер</p>
                <p className="font-semibold">{data.current.windSpeed} км/год</p>
              </div>
            </div>
          </div>
        </div>

        {/* Прогноз на 7 днів */}
        <div>
          <h3 className="mb-3 text-sm font-semibold text-slate-700 dark:text-slate-300">
            Прогноз на 7 днів
          </h3>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
            {data.dailyForecast.map((day) => {
              const meta = getWeatherMeta(day.weatherCode);
              return (
                <div
                  key={day.date}
                  className="flex flex-col items-center justify-between rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-center dark:border-slate-800 dark:bg-slate-800/50"
                >
                  <span className="text-xs font-medium capitalize text-slate-600 dark:text-slate-300">
                    {formatShortWeekday(day.date)}
                  </span>

                  <div className="my-2">
                    <WeatherIcon kind={meta.kind} className="h-6 w-6" />
                  </div>

                  <div className="text-xs">
                    <span className="font-semibold text-slate-900 dark:text-slate-100">
                      {day.tempMax}°
                    </span>
                    <span className="mx-1 text-slate-400">/</span>
                    <span className="text-slate-500 dark:text-slate-400">{day.tempMin}°</span>
                  </div>

                  <span className="mt-1 text-[11px] text-sky-600 dark:text-sky-400">
                    {day.precipitationSum > 0 ? `${day.precipitationSum} мм` : 'Без опадів'}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </CardBody>
    </Card>
  );
}