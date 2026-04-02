'use client';

import { useEffect, useState } from 'react';
import AppShell from '@/components/layout/AppShell';
import StatCard from '@/components/ui/StatCard';
import TrendsChart from '@/components/dashboard/TrendsChart';
import CategoryChart from '@/components/dashboard/CategoryChart';
import RecentActivity from '@/components/dashboard/RecentActivity';
import AIInsights from '@/components/dashboard/AIInsights';
import AIChat from '@/components/dashboard/AIChat';
import { dashboard, type DashboardSummary, type CategoryData, type TrendData, type FinancialRecord } from '@/lib/api';
import { formatCurrency } from '@/lib/utils';
import { TrendingUp, TrendingDown, Wallet, BarChart3 } from 'lucide-react';
import { useAuth } from '@/lib/auth-context';

export default function DashboardPage() {
  const { user } = useAuth();
  const [summary, setSummary]       = useState<DashboardSummary | null>(null);
  const [categories, setCategories] = useState<CategoryData[]>([]);
  const [trends, setTrends]         = useState<TrendData[]>([]);
  const [recent, setRecent]         = useState<FinancialRecord[]>([]);
  const [loading, setLoading]       = useState(true);
  const [error, setError]           = useState('');

  useEffect(() => {
    Promise.all([
      dashboard.summary(),
      dashboard.categories(),
      dashboard.trends('monthly'),
      dashboard.recent(6),
    ]).then(([s, c, t, r]) => {
      setSummary(s); setCategories(c); setTrends(t); setRecent(r);
    }).catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <AppShell>
      <div className="p-6 space-y-5 animate-in">

        {/* Header */}
        <div className="flex items-end justify-between">
          <div>
            <p className="text-xs font-medium tracking-widest uppercase mb-1.5 mono"
              style={{ color: 'var(--accent-2)', letterSpacing: '0.12em' }}>
              {getDateLabel()}
            </p>
            <h1 className="text-3xl font-bold tracking-tight" style={{ color: 'var(--text)' }}>
              {getGreeting()}, {user?.name?.split(' ')[0]}.
            </h1>
          </div>
          <p className="text-sm pb-1 mono" style={{ color: 'var(--text-subtle)' }}>
            Financial Overview
          </p>
        </div>

        {error && (
          <div className="rounded-xl px-4 py-3 text-sm border"
            style={{ background: 'rgba(239,68,68,0.08)', borderColor: 'rgba(239,68,68,0.3)', color: 'var(--red)' }}>
            {error}
          </div>
        )}

        {/* ── Row 1: Stat cards ─────────────────────────────── */}
        {loading ? <SkeletonCards /> : summary && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard label="Net Balance"    value={formatCurrency(summary.netBalance)}    icon={Wallet}    color={summary.netBalance >= 0 ? 'var(--green)' : 'var(--red)'} trend={{ value: 'All time', up: summary.netBalance >= 0 }} />
            <StatCard label="Total Income"   value={formatCurrency(summary.totalIncome)}   icon={TrendingUp}   color="var(--green)" />
            <StatCard label="Total Expenses" value={formatCurrency(summary.totalExpenses)} icon={TrendingDown} color="var(--red)" />
            <StatCard label="Total Records"  value={summary.totalRecords.toString()}       icon={BarChart3}    color="var(--accent)" sub="Active entries" />
          </div>
        )}

        {!loading && (
          <>
            {/* ── Row 2: Trend chart (wide) + Category chart ── */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <div className="lg:col-span-2">
                <TrendsChart data={trends} />
              </div>
              <CategoryChart data={categories} />
            </div>

            {/* ── Row 3: AI Insights (wide) + Recent Activity ── */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <div className="lg:col-span-2">
                <AIInsights />
              </div>
              <RecentActivity records={recent} />
            </div>
          </>
        )}
      </div>

      {!loading && <AIChat />}
    </AppShell>
  );
}

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

function getDateLabel() {
  return new Date().toLocaleDateString('en-US', {
    weekday: 'long', month: 'long', day: 'numeric', year: 'numeric',
  });
}

function SkeletonCards() {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {Array(4).fill(0).map((_, i) => (
        <div key={i} className="h-28 rounded-2xl animate-pulse" style={{ background: 'var(--surface-2)' }} />
      ))}
    </div>
  );
}
