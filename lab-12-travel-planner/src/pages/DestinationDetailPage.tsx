import { useParams, Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { Button, Card, CardBody } from "../components";

export default function DestinationDetailPage() {
  const { code } = useParams<{ code: string }>();

  return (
    <section className="space-y-4">
      <Link to="/destinations" className="inline-block">
        <Button
          variant="ghost"
          size="sm"
          leftIcon={<ArrowLeft className="h-4 w-4" />}
        >
          Назад до каталогу
        </Button>
      </Link>
      <Card>
        <CardBody>
          Деталі напрямку <strong>{code?.toUpperCase()}</strong> та прогноз
          погоди (Крок 4).
        </CardBody>
      </Card>
    </section>
  );
}
