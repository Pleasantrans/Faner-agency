'use client';

import { useEffect } from 'react';
import { AlertTriangle, RefreshCw, Home } from 'lucide-react';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log error to error reporting service (Sentry, etc.)
    console.error('Application error:', error);
  }, [error]);

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-8 text-center">
          {/* Error Icon */}
          <div className="w-16 h-16 rounded-full bg-red-500/10 border border-red-500/20 flex items-center justify-center mx-auto mb-4">
            <AlertTriangle className="w-8 h-8 text-red-400" />
          </div>

          {/* Error Message */}
          <h1 className="text-2xl font-bold text-slate-50 mb-2">
            Yon Erè Rive!
          </h1>
          <p className="text-sm text-slate-400 mb-6">
            Nou regrèt, yon bagay pa mache kòrèkteman. Tanpri eseye ankò.
          </p>

          {/* Error Details (Development only) */}
          {process.env.NODE_ENV === 'development' && (
            <div className="mb-6 rounded-lg bg-slate-950 border border-slate-800 p-4 text-left">
              <p className="text-xs font-mono text-red-400 break-all">
                {error.message}
              </p>
              {error.digest && (
                <p className="text-xs text-slate-500 mt-2">
                  Digest: {error.digest}
                </p>
              )}
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-3">
            <button
              onClick={reset}
              className="flex-1 rounded-lg bg-emerald-500 px-4 py-3 text-sm font-semibold text-white hover:bg-emerald-400 transition-colors flex items-center justify-center gap-2"
            >
              <RefreshCw className="w-4 h-4" />
              Eseye Ankò
            </button>
            <a
              href="/ht"
              className="flex-1 rounded-lg border border-slate-700 px-4 py-3 text-sm font-semibold text-slate-300 hover:bg-slate-800 transition-colors flex items-center justify-center gap-2"
            >
              <Home className="w-4 h-4" />
              Retounen Lakay
            </a>
          </div>

          {/* Support Link */}
          <p className="text-xs text-slate-500 mt-6">
            Si pwoblèm lan kontinye,{' '}
            <a
              href="mailto:support@faner.agency"
              className="text-emerald-400 hover:text-emerald-300 underline"
            >
              kontakte sipò nou
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}

