import { useNavigate } from 'react-router';
import { ArrowLeft } from 'lucide-react';

export default function BackLink({ label = 'Back', to }: { label?: string; to?: string }) {
  const navigate = useNavigate();
  return (
    <button
      onClick={() => (to ? navigate(to) : navigate(-1))}
      className="mb-4 inline-flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900"
    >
      <ArrowLeft className="h-4 w-4" />
      {label}
    </button>
  );
}
