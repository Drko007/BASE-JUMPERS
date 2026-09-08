import { Link } from 'react-router';
import type { Skill } from '../data/types';

interface CategoryCardProps {
  icon: string;
  title: string;
  count: number;
  skill: Skill;
}

export default function CategoryCard({ icon, title, count, skill }: CategoryCardProps) {
  return (
    <Link
      to={`/search?skill=${encodeURIComponent(skill)}`}
      className="group rounded-xl border border-gray-200 bg-white p-6 text-center shadow-sm transition-all hover:border-primary/20 hover:shadow-md"
    >
      <div className="mb-3 text-4xl transition-transform group-hover:scale-110" aria-hidden>
        {icon}
      </div>
      <h3 className="mb-1 font-semibold text-gray-900">{title}</h3>
      <p className="text-sm text-gray-500">
        {count} {count === 1 ? 'professional' : 'professionals'}
      </p>
    </Link>
  );
}
