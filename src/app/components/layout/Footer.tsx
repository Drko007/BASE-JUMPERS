import { Link } from 'react-router';
import { Shield } from 'lucide-react';
import { env } from '@/lib/env';

export default function Footer() {
  return (
    <footer className="mt-16 bg-gray-900 py-8 text-white">
      <div className="mx-auto max-w-7xl px-4 text-center">
        <div className="mb-3 flex items-center justify-center gap-2">
          <span className="rounded-lg bg-secondary p-2">
            <Shield className="h-5 w-5" />
          </span>
          <span className="text-lg font-bold">{env.appName}</span>
        </div>
        <p className="text-sm text-gray-400">
          Your trusted marketplace for blue-collar services in Nairobi
        </p>
        <nav
          className="mt-4 flex flex-wrap justify-center gap-4 text-xs text-gray-400"
          aria-label="Legal"
        >
          <Link to="/terms" className="hover:text-white">
            Terms of service
          </Link>
          <Link to="/privacy" className="hover:text-white">
            Privacy policy
          </Link>
          <a
            href={`https://wa.me/${env.supportWhatsApp.replace(/\D/g, '')}`}
            target="_blank"
            rel="noreferrer"
            className="hover:text-white"
          >
            Support on WhatsApp
          </a>
        </nav>
        <p className="mt-4 text-xs text-gray-500">
          © {new Date().getFullYear()} {env.appName}. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
