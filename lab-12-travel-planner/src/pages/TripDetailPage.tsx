import { useParams, Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Button, Card, CardBody } from '../components';

export default function TripDetailPage() {
  const { tripId } = useParams<{ tripId: string }>();

  return (
    <section className="space-y-4">
      <Link to="/trips" className="inline-block">
        <Button variant="ghost" size="sm" leftIcon={<ArrowLeft className="h-4 w-4" />}>
          До списку подорожей
        </Button>
      </Link>
      <Card>
        <CardBody>
          Конструктор маршруту для подорожі <strong>{tripId}</strong> та активності (Крок 7).
        </CardBody>
      </Card>
    </section>
  );
}