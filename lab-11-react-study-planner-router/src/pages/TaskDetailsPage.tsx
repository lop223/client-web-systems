import { useParams } from 'react-router';

export default function TaskDetailsPage() {
  const { taskId } = useParams();

  return <div className="status-panel">Деталі завдання #{taskId} готуються у Кроці 4...</div>;
}
