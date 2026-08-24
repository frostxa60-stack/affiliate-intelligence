'use client';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-[var(--color-bg)]">
      <div className="max-w-md w-full text-center">
        <h1 className="text-3xl font-bold mb-4">Terjadi Kesalahan</h1>
        <p className="text-[var(--color-text-muted)] mb-6">
          {error.message || 'Terjadi kesalahan tidak terduga'}
        </p>
        <button
          onClick={reset}
          className="px-6 py-2.5 bg-[var(--color-primary)] text-white rounded-lg hover:bg-[var(--color-primary-hover)] transition-colors"
        >
          Coba Lagi
        </button>
      </div>
    </div>
  );
}