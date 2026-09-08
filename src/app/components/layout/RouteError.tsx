import { isRouteErrorResponse, useNavigate, useRouteError } from 'react-router';

/** Rendered by React Router when a loader/route throws. */
export default function RouteError() {
  const error = useRouteError();
  const navigate = useNavigate();
  const title = isRouteErrorResponse(error) ? `${error.status} ${error.statusText}` : 'Error';
  const message = isRouteErrorResponse(error)
    ? error.data
    : error instanceof Error
      ? error.message
      : 'Unexpected error';

  return (
    <div className="flex min-h-[60vh] items-center justify-center px-4">
      <div className="max-w-md text-center">
        <h1 className="mb-2 text-2xl font-bold text-gray-900">{title}</h1>
        <p className="mb-6 text-gray-600">{String(message)}</p>
        <button
          onClick={() => navigate('/')}
          className="rounded-lg bg-primary px-6 py-3 font-medium text-white hover:bg-blue-900"
        >
          Back to home
        </button>
      </div>
    </div>
  );
}
