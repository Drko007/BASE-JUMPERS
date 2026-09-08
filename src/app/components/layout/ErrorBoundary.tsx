import { Component, type ErrorInfo, type ReactNode } from 'react';
import { env } from '@/lib/env';

interface Props {
  children: ReactNode;
}
interface State {
  error: Error | null;
}

/** Last line of defence: catches render errors anywhere under the router. */
export default class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    // Phase 5 swaps this for Sentry.captureException.
    console.error('Unhandled render error', error, info.componentStack);
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
        <div className="max-w-md text-center">
          <h1 className="mb-2 text-2xl font-bold text-gray-900">Something went wrong</h1>
          <p className="mb-6 text-gray-600">
            Please reload the page. If this keeps happening, contact support on WhatsApp at{' '}
            {env.supportWhatsApp}.
          </p>
          {env.isDev && (
            <pre className="mb-6 overflow-auto rounded-lg bg-red-50 p-4 text-left text-xs text-red-700">
              {this.state.error.message}
            </pre>
          )}
          <button
            onClick={() => window.location.reload()}
            className="rounded-lg bg-primary px-6 py-3 font-medium text-white hover:bg-blue-900"
          >
            Reload
          </button>
        </div>
      </div>
    );
  }
}
