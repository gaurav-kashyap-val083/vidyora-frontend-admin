import { useState, type FormEvent } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';

import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { ApiClientError } from '@/lib/api/client';
import type { AdminChallenge } from '@/lib/api/endpoints/adminAuth';
import { useAdminLogin, useAdminMe, useAdminVerifyTwoFactor } from '@/features/auth/useAdminAuth';

type LocationState = { from?: string } | null;

function getErrorMessage(error: unknown): string {
  if (error instanceof ApiClientError) return error.message;
  if (error instanceof Error && error.message) return error.message;
  return 'Something went wrong. Please try again.';
}

export function AdminLoginPage() {
  const { data: me, isPending } = useAdminMe();
  const login = useAdminLogin();
  const verify = useAdminVerifyTwoFactor();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as LocationState)?.from ?? '/';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [challenge, setChallenge] = useState<AdminChallenge | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  if (isPending) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-canvas text-sm text-fg-muted">
        Loading...
      </div>
    );
  }

  if (me) {
    return <Navigate to={from} replace />;
  }

  const handleLogin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);
    try {
      const nextChallenge = await login.mutateAsync({
        email: email.trim(),
        password,
        remember_me: false,
      });
      setChallenge(nextChallenge);
      setCode('');
    } catch (error) {
      setFormError(getErrorMessage(error));
    }
  };

  const handleVerify = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!challenge) return;
    setFormError(null);
    try {
      await verify.mutateAsync({ challenge: challenge.challenge, code: code.trim() });
      navigate(from, { replace: true });
    } catch (error) {
      setFormError(getErrorMessage(error));
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-canvas px-4 py-10">
      <div className="w-full max-w-md rounded-2xl border border-line bg-surface p-6 shadow-modal sm:p-8">
        <div className="mb-6 space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-primary">
            Vidyora Admin
          </p>
          <h1 className="font-display text-2xl font-bold text-fg">Staff sign in</h1>
          <p className="text-sm text-fg-muted">
            Use your staff account. Two-factor authentication is required.
          </p>
        </div>

        {formError ? (
          <Alert variant="error" className="mb-4">
            {formError}
          </Alert>
        ) : null}

        {!challenge ? (
          <form className="space-y-4" onSubmit={handleLogin} noValidate>
            <Input
              label="Email"
              type="email"
              name="email"
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              maxLength={254}
            />
            <Input
              label="Password"
              type="password"
              name="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              maxLength={128}
            />
            <Button type="submit" className="w-full" loading={login.isPending}>
              Continue
            </Button>
          </form>
        ) : (
          <form className="space-y-4" onSubmit={handleVerify} noValidate>
            {challenge.enrollment ? (
              <Alert variant="info">
                Two-factor setup is required for this staff account. Scan the QR code in your
                authenticator app, then enter the 6-digit code.
                <div className="mt-3 overflow-hidden rounded-lg border border-line bg-surface p-2">
                  <img
                    src={challenge.enrollment.qr_image}
                    alt="Two-factor authentication QR code"
                    className="mx-auto h-40 w-40"
                  />
                </div>
                <p className="mt-2 break-all font-mono text-xs text-fg-muted">
                  Secret: {challenge.enrollment.secret}
                </p>
              </Alert>
            ) : (
              <Alert variant="info">Enter the 6-digit code from your authenticator app.</Alert>
            )}

            <Input
              label="Authentication code"
              name="code"
              inputMode="numeric"
              autoComplete="one-time-code"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="123456"
              required
              maxLength={40}
            />

            <div className="flex gap-3">
              <Button
                type="button"
                variant="secondary"
                className="w-full"
                onClick={() => {
                  setChallenge(null);
                  setCode('');
                  setFormError(null);
                }}
                disabled={verify.isPending}
              >
                Back
              </Button>
              <Button type="submit" className="w-full" loading={verify.isPending}>
                Verify and sign in
              </Button>
            </div>
          </form>
        )}

        <p className="mt-6 text-xs text-fg-muted">
          Admin access is restricted to authorized Vidyora staff.
        </p>
      </div>
    </main>
  );
}
