'use client';

import { useEffect, useState } from 'react';
import { ai } from '@/lib/api';
import { RefreshCw, AlertCircle, Zap } from 'lucide-react';

const TAGS = ['Income', 'Expense', 'Trend', 'Strategy'];

export default function AIInsights() {
  const [insights, setInsights] = useState<string[]>([]);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState('');
  const [refreshing, setRefreshing] = useState(false);

  const load = async (bust = false) => {
    bust ? setRefreshing(true) : setLoading(true);
    setError('');
    try {
      const data = await ai.insights();
      setInsights(data);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Failed to load insights');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => { load(); }, []);

  return (
    <div className="rounded-xl border overflow-hidden"
      style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>

      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b"
        style={{ borderColor: 'var(--border)', background: 'var(--surface-2)' }}>
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center w-6 h-6"
            style={{ color: 'var(--accent)' }}>
            <Zap size={15} fill="currentColor" />
          </div>
          <div>
            <h3 className="text-sm font-bold tracking-tight" style={{ color: 'var(--text)' }}>
              AI Financial Brief
            </h3>
            <p className="text-xs mono mt-0.5" style={{ color: 'var(--text-subtle)' }}>
              Powered by GPT-4o mini · refreshes hourly
            </p>
          </div>
        </div>
        <button onClick={() => load(true)} disabled={refreshing || loading}
          className="p-1.5 rounded-lg transition-colors hover:bg-white/5 disabled:opacity-30"
          style={{ color: 'var(--text-subtle)' }}>
          <RefreshCw size={13} className={refreshing ? 'animate-spin' : ''} />
        </button>
      </div>

      {/* Content */}
      <div className="px-5 py-4">
        {loading ? (
          <div className="space-y-4">
            {Array(4).fill(0).map((_, i) => (
              <div key={i} className="flex gap-4 items-start">
                <div className="w-8 h-4 rounded animate-pulse flex-shrink-0 mt-1"
                  style={{ background: 'var(--surface-3)' }} />
                <div className="flex-1 space-y-2">
                  <div className="h-3 rounded animate-pulse" style={{ background: 'var(--surface-3)', width: '88%' }} />
                  <div className="h-3 rounded animate-pulse" style={{ background: 'var(--surface-3)', width: '62%' }} />
                </div>
              </div>
            ))}
            <p className="text-xs mono text-center pt-1" style={{ color: 'var(--text-subtle)' }}>
              Analysing financial data…
            </p>
          </div>
        ) : error ? (
          <div className="flex items-start gap-2.5 rounded-lg p-3 text-sm border"
            style={{ background: 'var(--red-dim)', borderColor: 'rgba(240,79,79,0.2)', color: 'var(--red)' }}>
            <AlertCircle size={14} className="mt-0.5 flex-shrink-0" />
            <span className="text-xs">{error}</span>
          </div>
        ) : (
          <div className="space-y-0">
            {insights.map((insight, i) => (
              <div key={i}
                className="group flex gap-4 py-3.5 border-b last:border-0 transition-colors hover:bg-white/[0.02] -mx-5 px-5"
                style={{ borderColor: 'var(--border)' }}>

                {/* Number + tag */}
                <div className="flex-shrink-0 w-16 pt-0.5">
                  <span className="text-xs font-bold mono block" style={{ color: 'var(--accent)' }}>
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span className="text-xs mono mt-0.5 block" style={{ color: 'var(--text-subtle)' }}>
                    {TAGS[i] ?? 'Note'}
                  </span>
                </div>

                {/* Left accent line */}
                <div className="w-px self-stretch rounded-full flex-shrink-0"
                  style={{ background: 'var(--border-2)' }} />

                {/* Text */}
                <p className="text-sm leading-relaxed flex-1"
                  style={{ color: 'var(--text-muted)' }}>
                  {insight}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
