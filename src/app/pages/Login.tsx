import { useState, type FormEvent } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { Phone, ShieldCheck } from 'lucide-react';
import { toast } from 'sonner';
import { homeForRole, useAuth } from '../auth/AuthContext';
import { ApiError } from '../services';
import { isValidKenyanPhone, normalizeKenyanPhone } from '@/lib/phone';
import { env } from '@/lib/env';

type Step = 'phone' | 'code';

export default function Login() {
  const { requestOtp, verifyOtp, user } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const wantsProfessional = params.get('role') === 'professional';
  const next = params.get('next');

  const [step, setStep] = useState<Step>('phone');
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState<'customer' | 'professional'>(
    wantsProfessional ? 'professional' : 'customer'
  );
  const [devCode, setDevCode] = useState<string | undefined>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (user) {
    navigate(next || homeForRole(user.role), { replace: true });
    return null;
  }

  const submitPhone = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!isValidKenyanPhone(phone)) {
      setError('Enter a valid Kenyan mobile number, e.g. 0712 345 678');
      return;
    }
    setBusy(true);
    try {
      const result = await requestOtp(phone);
      setDevCode(result.devCode);
      setStep('code');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not send code. Try again.');
    } finally {
      setBusy(false);
    }
  };

  const submitCode = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const session = await verifyOtp(phone, code, { name, role });
      toast.success(`Welcome, ${session.user.name}`);
      navigate(next || homeForRole(session.user.role), { replace: true });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Sign-in failed. Try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex min-h-[70vh] items-center justify-center px-4 py-10">
      <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-white p-8 shadow-sm">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-blue-50">
            {step === 'phone' ? (
              <Phone className="h-6 w-6 text-primary" />
            ) : (
              <ShieldCheck className="h-6 w-6 text-primary" />
            )}
          </div>
          <h1 className="text-2xl font-bold text-gray-900">
            {step === 'phone' ? 'Sign in with your phone' : 'Enter the code we sent'}
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            {step === 'phone'
              ? 'We will text you a one-time code. No password needed.'
              : `Sent by SMS to ${normalizeKenyanPhone(phone)}`}
          </p>
        </div>

        {error && (
          <div role="alert" className="mb-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {step === 'phone' ? (
          <form onSubmit={submitPhone} className="space-y-4">
            <div>
              <label htmlFor="phone" className="mb-1 block text-sm font-medium text-gray-700">
                Mobile number
              </label>
              <input
                id="phone"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="07XX XXX XXX"
                className="w-full rounded-lg border border-gray-300 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/30"
              />
            </div>

            <fieldset>
              <legend className="mb-1 block text-sm font-medium text-gray-700">I am a</legend>
              <div className="grid grid-cols-2 gap-2">
                {(['customer', 'professional'] as const).map((r) => (
                  <label
                    key={r}
                    className={`cursor-pointer rounded-lg border px-4 py-3 text-center text-sm font-medium ${
                      role === r
                        ? 'border-primary bg-blue-50 text-primary'
                        : 'border-gray-300 text-gray-700'
                    }`}
                  >
                    <input
                      type="radio"
                      name="role"
                      value={r}
                      checked={role === r}
                      onChange={() => setRole(r)}
                      className="sr-only"
                    />
                    {r === 'customer' ? 'Customer' : 'Professional (fundi)'}
                  </label>
                ))}
              </div>
              <p className="mt-1 text-xs text-gray-500">Only used if this is your first sign-in.</p>
            </fieldset>

            <div>
              <label htmlFor="name" className="mb-1 block text-sm font-medium text-gray-700">
                Your name <span className="text-gray-400">(new accounts only)</span>
              </label>
              <input
                id="name"
                type="text"
                autoComplete="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Amina Hassan"
                className="w-full rounded-lg border border-gray-300 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/30"
              />
            </div>

            <button
              type="submit"
              disabled={busy}
              className="w-full rounded-lg bg-secondary px-6 py-3 font-medium text-white hover:bg-orange-600 disabled:opacity-60"
            >
              {busy ? 'Sending…' : 'Send code'}
            </button>
          </form>
        ) : (
          <form onSubmit={submitCode} className="space-y-4">
            <div>
              <label htmlFor="code" className="mb-1 block text-sm font-medium text-gray-700">
                6-digit code
              </label>
              <input
                id="code"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                pattern="[0-9]{6}"
                maxLength={6}
                required
                autoFocus
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
                className="w-full rounded-lg border border-gray-300 px-4 py-3 text-center text-2xl tracking-[0.5em] focus:outline-none focus:ring-2 focus:ring-primary/30"
              />
            </div>
            {devCode && env.apiBackend === 'mock' && (
              <p className="rounded-lg bg-amber-50 px-4 py-2 text-center text-sm text-amber-800">
                Demo mode: your code is <strong>{devCode}</strong>
              </p>
            )}
            <button
              type="submit"
              disabled={busy || code.length !== 6}
              className="w-full rounded-lg bg-primary px-6 py-3 font-medium text-white hover:bg-blue-900 disabled:opacity-60"
            >
              {busy ? 'Verifying…' : 'Verify and continue'}
            </button>
            <button
              type="button"
              onClick={() => {
                setStep('phone');
                setCode('');
              }}
              className="w-full text-sm text-gray-500 hover:text-gray-900"
            >
              Use a different number
            </button>
          </form>
        )}

        {env.apiBackend === 'mock' && step === 'phone' && (
          <div className="mt-6 rounded-lg border border-dashed border-gray-300 p-3 text-xs text-gray-500">
            <p className="mb-1 font-medium text-gray-700">Demo accounts</p>
            <ul className="space-y-0.5">
              <li>Customer: 0712 000 001</li>
              <li>Professional: 0712 000 002</li>
              <li>Admin: 0712 000 009</li>
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
