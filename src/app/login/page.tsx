'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { TrendingUp, Eye, EyeOff, AlertCircle } from 'lucide-react';

export default function LoginPage() {
  const { login, user, loading } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState('admin@finance.com');
  const [password, setPassword] = useState('password123');
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!loading && user) router.replace('/dashboard');
  }, [user, loading, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(email, password);
      router.push('/dashboard');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex" style={{ background: 'var(--bg)' }}>
      {/* Left panel — branding */}
      <div className="hidden lg:flex lg:w-1/2 flex-col justify-between p-12 relative overflow-hidden"
        style={{ background: 'linear-gradient(135deg, #0d0e16 0%, #13111f 50%, #0a0b12 100%)' }}>
        {/* grid lines */}
        <div className="absolute inset-0 opacity-10"
          style={{ backgroundImage: 'linear-gradient(var(--border) 1px, transparent 1px), linear-gradient(90deg, var(--border) 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
        {/* glow */}
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full opacity-20 blur-3xl"
          style={{ background: 'radial-gradient(circle, var(--accent) 0%, transparent 70%)' }} />

        <div className="relative z-10">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center"
              style={{ background: 'var(--accent)' }}>
              <TrendingUp size={18} className="text-white" />
            </div>
            <span className="text-xl font-bold tracking-tight" style={{ color: 'var(--text)' }}>FinFlow</span>
          </div>
        </div>

        <div className="relative z-10 space-y-6">
          <div className="space-y-3">
            <h1 className="text-4xl font-bold leading-tight" style={{ color: 'var(--text)' }}>
              Financial intelligence<br />
              <span style={{ color: 'var(--accent-2)' }}>at your fingertips</span>
            </h1>
            <p className="text-base leading-relaxed" style={{ color: 'var(--text-muted)' }}>
              Track income, monitor expenses, and gain insights from your financial data — all in one place.
            </p>
          </div>

          {/* mini stat cards */}
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: 'Net Balance', value: '+$24,580', color: 'var(--green)' },
              { label: 'This Month', value: '$8,240', color: 'var(--accent-2)' },
              { label: 'Expenses', value: '$3,660', color: 'var(--red)' },
              { label: 'Saved', value: '+18.4%', color: 'var(--amber)' },
            ].map(s => (
              <div key={s.label} className="rounded-xl p-4 border"
                style={{ background: 'rgba(255,255,255,0.03)', borderColor: 'var(--border)' }}>
                <div className="text-xs mb-1" style={{ color: 'var(--text-subtle)' }}>{s.label}</div>
                <div className="text-lg font-semibold" style={{ color: s.color }}>{s.value}</div>
              </div>
            ))}
          </div>
        </div>

        <p className="relative z-10 text-xs" style={{ color: 'var(--text-subtle)' }}>
          © 2024 FinFlow. Secure financial management.
        </p>
      </div>

      {/* Right panel — login form */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-md space-y-8 animate-in">
          {/* mobile logo */}
          <div className="flex lg:hidden items-center gap-2 justify-center">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: 'var(--accent)' }}>
              <TrendingUp size={18} className="text-white" />
            </div>
            <span className="text-xl font-bold" style={{ color: 'var(--text)' }}>FinFlow</span>
          </div>

          <div>
            <h2 className="text-2xl font-bold" style={{ color: 'var(--text)' }}>Welcome back</h2>
            <p className="mt-1 text-sm" style={{ color: 'var(--text-muted)' }}>Sign in to your account to continue</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div className="flex items-center gap-2 rounded-lg px-4 py-3 text-sm border"
                style={{ background: 'rgba(239,68,68,0.08)', borderColor: 'rgba(239,68,68,0.3)', color: 'var(--red)' }}>
                <AlertCircle size={16} />
                {error}
              </div>
            )}

            <div className="space-y-2">
              <label className="block text-sm font-medium" style={{ color: 'var(--text-muted)' }}>Email address</label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
                className="w-full rounded-xl px-4 py-3 text-sm outline-none transition-all focus:ring-2"
                style={{
                  background: 'var(--surface-2)',
                  border: '1px solid var(--border)',
                  color: 'var(--text)',
                }}
                onFocus={e => (e.target.style.borderColor = 'var(--accent)')}
                onBlur={e => (e.target.style.borderColor = 'var(--border)')}
              />
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium" style={{ color: 'var(--text-muted)' }}>Password</label>
              <div className="relative">
                <input
                  type={show ? 'text' : 'password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  required
                  className="w-full rounded-xl px-4 py-3 text-sm outline-none pr-12"
                  style={{
                    background: 'var(--surface-2)',
                    border: '1px solid var(--border)',
                    color: 'var(--text)',
                  }}
                  onFocus={e => (e.target.style.borderColor = 'var(--accent)')}
                  onBlur={e => (e.target.style.borderColor = 'var(--border)')}
                />
                <button type="button" onClick={() => setShow(p => !p)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded"
                  style={{ color: 'var(--text-muted)' }}>
                  {show ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 rounded-xl text-sm font-semibold transition-all disabled:opacity-50"
              style={{ background: 'var(--accent)', color: '#fff' }}
              onMouseEnter={e => !submitting && ((e.target as HTMLElement).style.background = 'var(--accent-2)')}
              onMouseLeave={e => !submitting && ((e.target as HTMLElement).style.background = 'var(--accent)')}
            >
              {submitting ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-4 h-4 border-2 border-t-transparent border-white rounded-full animate-spin" />
                  Signing in…
                </span>
              ) : 'Sign in'}
            </button>
          </form>

          <div className="rounded-xl p-4 border text-xs space-y-1"
            style={{ background: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--text-muted)' }}>
            <p className="font-medium mb-2" style={{ color: 'var(--text-subtle)' }}>Demo credentials</p>
            <p><span className="font-medium" style={{ color: 'var(--text)' }}>Admin:</span> admin@finance.com / password123</p>
            <p><span className="font-medium" style={{ color: 'var(--text)' }}>Analyst:</span> analyst@finance.com / password123</p>
            <p><span className="font-medium" style={{ color: 'var(--text)' }}>Viewer:</span> viewer@finance.com / password123</p>
          </div>
        </div>
      </div>
    </div>
  );
}
