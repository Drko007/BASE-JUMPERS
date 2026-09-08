import { Link } from 'react-router';
import { Home, Search } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="flex min-h-[70vh] items-center justify-center px-4">
      <div className="max-w-md text-center">
        <h1 className="mb-4 text-8xl font-bold text-primary">404</h1>
        <h2 className="mb-4 text-3xl font-bold text-gray-900">Page not found</h2>
        <p className="mb-8 text-gray-600">
          Sorry, the page you're looking for doesn't exist or has been moved.
        </p>
        <div className="flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            to="/"
            className="flex items-center justify-center gap-2 rounded-lg bg-primary px-6 py-3 font-medium text-white hover:bg-blue-900"
          >
            <Home className="h-5 w-5" />
            Back to home
          </Link>
          <Link
            to="/search"
            className="flex items-center justify-center gap-2 rounded-lg border-2 border-gray-300 bg-white px-6 py-3 font-medium text-gray-700 hover:bg-gray-50"
          >
            <Search className="h-5 w-5" />
            Find professionals
          </Link>
        </div>
      </div>
    </div>
  );
}
