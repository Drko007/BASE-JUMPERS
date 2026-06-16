import { useNavigate } from 'react-router';

interface CategoryCardProps {
  icon: string;
  title: string;
  count: number;
  skill: string;
}

export default function CategoryCard({ icon, title, count, skill }: CategoryCardProps) {
  const navigate = useNavigate();

  return (
    <button
      onClick={() => navigate(`/search?skill=${skill}`)}
      className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 hover:shadow-md hover:border-primary/20 transition-all text-center group"
    >
      <div className="text-4xl mb-3 group-hover:scale-110 transition-transform">{icon}</div>
      <h3 className="font-semibold text-gray-900 mb-1">{title}</h3>
      <p className="text-sm text-gray-500">{count} professionals</p>
    </button>
  );
}
