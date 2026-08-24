'use client';

import { useState, useEffect, Suspense } from 'react';
import { signIn } from 'next-auth/react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get('callbackUrl') || '/dashboard';
  const error = searchParams.get('error');
  const registerMode = searchParams.get('register') === 'true';

  const [isSignUp, setIsSignUp] = useState(registerMode);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [niche, setNiche] = useState('');
  const [loading, setLoading] = useState(false);
  const [errMsg, setErrMsg] = useState(error ? 'Email atau password salah' : '');

  useEffect(() => {
    setIsSignUp(registerMode);
  }, [registerMode]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrMsg('');

    try {
      const result = await signIn('credentials', {
        email,
        password,
        isSignUp: isSignUp.toString(),
        niche,
        redirect: false,
        callbackUrl,
      });

      if (result?.error) {
        setErrMsg(result.error);
      } else if (result?.ok) {
        router.push(callbackUrl);
        router.refresh();
      } else {
        setErrMsg('Terjadi kesalahan');
      }
    } catch {
      setErrMsg('Gagal terhubung ke server');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12 bg-[var(--color-bg)]">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold tracking-tight">Affiliate Intelligence</h1>
          <p className="text-[var(--color-text-muted)] mt-2">
            {isSignUp ? 'Buat akun gratis' : 'Masuk ke akun kamu'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-xl p-6">
          {errMsg && (
            <div className="text-[var(--color-error)] text-sm text-center p-3 bg-[var(--color-error)]/10 rounded-lg">
              {errMsg}
            </div>
          )}

          <div>
            <label htmlFor="email" className="block text-sm font-medium mb-1">Email</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full px-4 py-2.5 bg-[var(--color-bg)] border border-[var(--color-border)] rounded-lg text-[var(--color-text)] placeholder-[var(--color-text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] focus:border-transparent"
              placeholder="kamu@email.com"
            />
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-medium mb-1">Password</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
              className="w-full px-4 py-2.5 bg-[var(--color-bg)] border border-[var(--color-border)] rounded-lg text-[var(--color-text)] placeholder-[var(--color-text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] focus:border-transparent"
              placeholder="Minimal 6 karakter"
            />
          </div>

          {isSignUp && (
            <div>
              <label htmlFor="niche" className="block text-sm font-medium mb-1">Niche (opsional)</label>
              <input
                id="niche"
                type="text"
                value={niche}
                onChange={(e) => setNiche(e.target.value)}
                className="w-full px-4 py-2.5 bg-[var(--color-bg)] border border-[var(--color-border)] rounded-lg text-[var(--color-text)] placeholder-[var(--color-text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] focus:border-transparent"
                placeholder="Contoh: Beauty & Skincare"
              />
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] text-white font-medium rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Memproses...' : (isSignUp ? 'Daftar' : 'Masuk')}
          </button>

          <p className="text-center text-sm text-[var(--color-text-muted)]">
            {isSignUp ? 'Sudah punya akun? ' : 'Belum punya akun? '}
            {isSignUp ? (
              <Link href="/login" className="text-[var(--color-primary)] hover:underline font-medium">
                Masuk
              </Link>
            ) : (
              <Link href="/login?register=true" className="text-[var(--color-primary)] hover:underline font-medium">
                Daftar
              </Link>
            )}
          </p>
        </form>

        <p className="text-center text-xs text-[var(--color-text-muted)] mt-6">
          Gratis 5 riset & 3 generate/bulan. Upgrade Pro Rp 150k/bln unlimited.
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><div className="animate-spin w-8 h-8 border-4 border-[var(--color-primary)] border-t-transparent rounded-full" /></div>}>
      <LoginForm />
    </Suspense>
  );
}