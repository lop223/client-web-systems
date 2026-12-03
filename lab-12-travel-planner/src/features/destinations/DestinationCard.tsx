import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MapPin, Users } from 'lucide-react';
import { Badge, Card, CardBody } from '../../components';
import { formatNumber } from '../../shared/lib/formatters';
import type { Destination } from './types';

interface DestinationCardProps {
  destination: Destination;
  onPrefetch?: (code: string) => void;
  actionSlot?: ReactNode;
  layout?: 'grid' | 'list';
}

export function DestinationCard({
  destination,
  onPrefetch,
  actionSlot,
  layout = 'grid',
}: DestinationCardProps) {
  const handlePrefetch = () => {
    onPrefetch?.(destination.id);
  };

  const isList = layout === 'list';

  return (
    <Card
      hoverable
      onMouseEnter={handlePrefetch}
      onFocus={handlePrefetch}
      className={`flex overflow-hidden ${isList ? 'flex-col sm:flex-row' : 'flex-col'}`}
    >
      <Link
        to={`/destinations/${destination.id}`}
        className={`relative block overflow-hidden bg-slate-100 dark:bg-slate-800 ${
          isList ? 'aspect-16/10 w-full shrink-0 sm:aspect-auto sm:w-56' : 'aspect-16/10 w-full'
        }`}
      >
        {destination.flagUrl ? (
          <img
            src={destination.flagUrl}
            alt={`Прапор ${destination.name}`}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-slate-400">
            Немає зображення
          </div>
        )}
        <div className="absolute top-3 left-3">
          <Badge variant="info">{destination.region}</Badge>
        </div>
      </Link>

      <CardBody className="flex flex-1 flex-col justify-between gap-4">
        <div className="space-y-2">
          <div className="flex items-start justify-between gap-2">
            <Link
              to={`/destinations/${destination.id}`}
              className="text-base font-semibold text-slate-900 transition-colors hover:text-sky-600 dark:text-slate-100 dark:hover:text-sky-400"
            >
              {destination.name}
            </Link>
            <span className="shrink-0 rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs text-slate-500 dark:bg-slate-800 dark:text-slate-400">
              {destination.id}
            </span>
          </div>

          <div className="space-y-1 text-xs text-slate-500 dark:text-slate-400">
            <p className="flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" />
              <span>Столиця: {destination.capital}</span>
            </p>
            <p className="flex items-center gap-1.5">
              <Users className="h-3.5 w-3.5 shrink-0 text-slate-400" />
              <span>Населення: {formatNumber(destination.population)}</span>
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-slate-100 pt-3 dark:border-slate-800">
          <Link
            to={`/destinations/${destination.id}`}
            className="inline-flex items-center gap-1 text-xs font-medium text-sky-600 hover:text-sky-700 dark:text-sky-400 dark:hover:text-sky-300"
          >
            <span>Детальніше та погода</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          {actionSlot}
        </div>
      </CardBody>
    </Card>
  );
}