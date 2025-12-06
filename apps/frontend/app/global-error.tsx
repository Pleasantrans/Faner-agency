'use client';

import { useEffect } from 'react';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log error to error reporting service
    console.error('Global error:', error);
  }, [error]);

  return (
    <html lang="ht">
      <body className="bg-slate-950">
        <div className="min-h-screen flex items-center justify-center p-4">
          <div className="max-w-md w-full text-center">
            <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-8">
              <div className="w-16 h-16 rounded-full bg-red-500/10 border border-red-500/20 flex items-center justify-center mx-auto mb-4">
                <svg
                  className="w-8 h-8 text-red-400"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                  />
                </svg>
              </div>

              <h1 className="text-2xl font-bold text-slate-50 mb-2">
                Yon Erè Grav Rive
              </h1>
              <p className="text-sm text-slate-400 mb-6">
                Aplikasyon an rankontre yon pwoblèm grav. Tanpri rechaje paj la.
              </p>

              {process.env.NODE_ENV === 'development' && error.message && (
                <div className="mb-6 rounded-lg bg-slate-950 border border-slate-800 p-4 text-left">
                  <p className="text-xs font-mono text-red-400 break-all">
                    {error.message}
                  </p>
                </div>
              )}

              <div className="flex gap-3">
                <button
                  onClick={reset}
                  className="flex-1 rounded-lg bg-emerald-500 px-4 py-3 text-sm font-semibold text-white hover:bg-emerald-400 transition-colors"
                >
                  Rechaje Paj
                </button>
                <a
                  href="/ht"
                  className="flex-1 rounded-lg border border-slate-700 px-4 py-3 text-sm font-semibold text-slate-300 hover:bg-slate-800 transition-colors"
                >
                  Retounen Lakay
                </a>
              </div>
            </div>
          </div>
        </div>
      </body>
    </html>
  );
}

