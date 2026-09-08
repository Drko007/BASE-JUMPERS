import { useLocation } from 'react-router';
import { env } from '@/lib/env';

/**
 * Placeholder legal pages. Replace the copy with counsel-reviewed text before
 * launch (Kenya Data Protection Act 2019, Consumer Protection Act 2012).
 */
export default function LegalPage() {
  const { pathname } = useLocation();
  const isPrivacy = pathname.startsWith('/privacy');

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="mb-2 text-3xl font-bold text-gray-900">
        {isPrivacy ? 'Privacy policy' : 'Terms of service'}
      </h1>
      <p className="mb-8 text-sm text-gray-500">Draft. Last updated: September 2026.</p>

      <div className="space-y-6 rounded-xl border border-gray-200 bg-white p-6 text-gray-700 shadow-sm">
        {isPrivacy ? (
          <>
            <p>
              {env.appName} collects your phone number, name, and the details of service requests
              you submit so that we can connect you with a professional and keep you informed.
            </p>
            <p>
              Professionals additionally provide identity and licensing documents for verification.
              These are stored securely, used only for verification, and retained only as long as
              the account is active.
            </p>
            <p>
              We are registered with the Office of the Data Protection Commissioner as required by
              the Data Protection Act, 2019. You may request a copy of your data or ask for it to be
              deleted by contacting support.
            </p>
          </>
        ) : (
          <>
            <p>
              {env.appName} is a marketplace that connects customers with independent service
              professionals. Professionals are not employees of {env.appName}.
            </p>
            <p>
              Prices shown are indicative hourly rates. The final price is agreed between you and
              the professional before work begins. Payments made through the platform are held until
              the job is marked complete.
            </p>
            <p>
              Disputes should be raised within 48 hours of job completion through the report
              function in your dashboard.
            </p>
          </>
        )}
        <p className="border-t border-gray-100 pt-4 text-sm text-gray-500">
          Questions? Contact support on WhatsApp at {env.supportWhatsApp}.
        </p>
      </div>
    </div>
  );
}
