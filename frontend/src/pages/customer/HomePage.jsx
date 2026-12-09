import { useEffect, useState } from 'react';
import { RefreshCw, CheckCircle2, AlertCircle } from 'lucide-react';
import { checkSystemHealth } from '../../services/healthService';

export default function HomePage() {
  const [health, setHealth] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadHealth = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await checkSystemHealth();
      setHealth(result);
    } catch (err) {
      setError(err.message || 'Unable to reach backend API');
      setHealth(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHealth();
  }, []);

  const dbConnected = health?.data?.database === 'connected';

  return (
    <div className="min-h-screen bg-[#FAFAF9] text-[#18181B]">
      <header className="border-b border-[#E4E4E7] bg-white">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-6">
          <span className="text-lg font-semibold tracking-tight">ShopSphere</span>
          <span className="text-xs font-medium uppercase tracking-wider text-[#71717A]">
            Phase 1 Foundation
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-6 py-16">
        <div className="max-w-2xl">
          <p className="text-xs font-medium uppercase tracking-widest text-[#0F766E]">
            System Initialization
          </p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-[#18181B]">
            Platform Architecture &amp; Connectivity
          </h1>
          <p className="mt-3 text-sm leading-6 text-[#71717A]">
            ShopSphere frontend (React, Vite, Tailwind CSS, React Router, Axios) and
            backend (Node.js, Express, Prisma, PostgreSQL) foundation verification.
          </p>
        </div>

        <section className="mt-10 rounded-lg border border-[#E4E4E7] bg-white p-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E4E4E7] pb-4">
            <div>
              <h2 className="text-sm font-semibold text-[#18181B]">
                Environment Health Check
              </h2>
              <p className="mt-0.5 text-xs text-[#71717A]">
                Live status from <code className="font-mono text-[#18181B]">GET /api/health</code>
              </p>
            </div>
            <button
              type="button"
              onClick={loadHealth}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-md border border-[#E4E4E7] bg-white px-3.5 py-2 text-xs font-medium text-[#18181B] transition-colors hover:bg-[#F4F4F5] disabled:opacity-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
              Re-check
            </button>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            <div className="rounded-md border border-[#E4E4E7] p-4">
              <p className="text-xs text-[#71717A]">Frontend</p>
              <div className="mt-2 flex items-center gap-2 text-sm font-medium">
                <CheckCircle2 className="h-4 w-4 text-[#15803D]" />
                <span>Ready (React + Vite)</span>
              </div>
            </div>

            <div className="rounded-md border border-[#E4E4E7] p-4">
              <p className="text-xs text-[#71717A]">Backend API</p>
              <div className="mt-2 flex items-center gap-2 text-sm font-medium">
                {loading ? (
                  <span className="text-[#71717A]">Checking...</span>
                ) : error ? (
                  <>
                    <AlertCircle className="h-4 w-4 text-[#B91C1C]" />
                    <span className="text-[#B91C1C]">Disconnected</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="h-4 w-4 text-[#15803D]" />
                    <span>Online ({health?.data?.environment})</span>
                  </>
                )}
              </div>
            </div>

            <div className="rounded-md border border-[#E4E4E7] p-4">
              <p className="text-xs text-[#71717A]">PostgreSQL / Prisma</p>
              <div className="mt-2 flex items-center gap-2 text-sm font-medium">
                {loading ? (
                  <span className="text-[#71717A]">Checking...</span>
                ) : dbConnected ? (
                  <>
                    <CheckCircle2 className="h-4 w-4 text-[#15803D]" />
                    <span>Connected</span>
                  </>
                ) : (
                  <>
                    <AlertCircle className="h-4 w-4 text-[#B91C1C]" />
                    <span className="text-[#B91C1C]">
                      {health?.data?.database || 'Unavailable'}
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>

          {error && (
            <div className="mt-4 rounded-md border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-xs text-[#991B1B]">
              {error}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
