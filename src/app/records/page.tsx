'use client';

import { useEffect, useState, useCallback } from 'react';
import AppShell from '@/components/layout/AppShell';
import RecordForm from '@/components/records/RecordForm';
import Badge from '@/components/ui/Badge';
import { records as recordsApi, type FinancialRecord, type RecordsPage } from '@/lib/api';
import { formatCurrency, formatDate } from '@/lib/utils';
import { useAuth } from '@/lib/auth-context';
import { Plus, Search, Pencil, Trash2, ChevronLeft, ChevronRight, Filter } from 'lucide-react';

const PAGE_SIZE = 10;

export default function RecordsPage() {
  const { isAdmin } = useAuth();
  const [page, setPage]           = useState<RecordsPage | null>(null);
  const [currentPage, setCurrent] = useState(1);
  const [search, setSearch]       = useState('');
  const [typeFilter, setType]     = useState('');
  const [loading, setLoading]     = useState(true);
  const [showForm, setShowForm]   = useState(false);
  const [editing, setEditing]     = useState<FinancialRecord | undefined>();
  const [deleting, setDeleting]   = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await recordsApi.getAll({
        page: String(currentPage),
        limit: String(PAGE_SIZE),
        ...(search ? { search } : {}),
        ...(typeFilter ? { type: typeFilter } : {}),
      });
      setPage(data);
    } finally {
      setLoading(false);
    }
  }, [currentPage, search, typeFilter]);

  useEffect(() => { load(); }, [load]);

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this record?')) return;
    setDeleting(id);
    try { await recordsApi.remove(id); load(); }
    finally { setDeleting(null); }
  };

  const inputStyle = { background: 'var(--surface-2)', border: '1px solid var(--border)', color: 'var(--text)' };

  return (
    <AppShell>
      <div className="p-8 space-y-6 animate-in">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold" style={{ color: 'var(--text)' }}>Financial Records</h1>
            <p className="text-sm mt-0.5" style={{ color: 'var(--text-muted)' }}>
              {page ? `${page.total} total entries` : 'Loading…'}
            </p>
          </div>
          {isAdmin && (
            <button onClick={() => { setEditing(undefined); setShowForm(true); }}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all"
              style={{ background: 'var(--accent)', color: '#fff' }}>
              <Plus size={16} />
              Add Record
            </button>
          )}
        </div>

        {/* Filters */}
        <div className="flex gap-3">
          <div className="relative flex-1 max-w-xs">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }} />
            <input value={search} onChange={e => { setSearch(e.target.value); setCurrent(1); }}
              placeholder="Search records…"
              className="w-full rounded-xl pl-9 pr-4 py-2.5 text-sm outline-none"
              style={inputStyle} />
          </div>
          <div className="flex items-center gap-2">
            <Filter size={15} style={{ color: 'var(--text-muted)' }} />
            <select value={typeFilter} onChange={e => { setType(e.target.value); setCurrent(1); }}
              className="rounded-xl px-3 py-2.5 text-sm outline-none"
              style={inputStyle}>
              <option value="">All types</option>
              <option value="INCOME">Income</option>
              <option value="EXPENSE">Expense</option>
            </select>
          </div>
        </div>

        {/* Table */}
        <div className="rounded-2xl border overflow-hidden" style={{ borderColor: 'var(--border)' }}>
          <table className="w-full text-sm">
            <thead>
              <tr style={{ background: 'var(--surface-2)', borderBottom: '1px solid var(--border)' }}>
                {['Description', 'Type', 'Amount', 'Category', 'Date', ...(isAdmin ? ['Actions'] : [])].map(h => (
                  <th key={h} className="text-left px-5 py-3 font-medium text-xs uppercase tracking-wider"
                    style={{ color: 'var(--text-subtle)' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array(5).fill(0).map((_, i) => (
                  <tr key={i} style={{ borderBottom: '1px solid var(--border)' }}>
                    {Array(isAdmin ? 6 : 5).fill(0).map((_, j) => (
                      <td key={j} className="px-5 py-4">
                        <div className="h-4 rounded animate-pulse" style={{ background: 'var(--surface-2)', width: j === 0 ? '60%' : '40%' }} />
                      </td>
                    ))}
                  </tr>
                ))
              ) : page?.records.length === 0 ? (
                <tr><td colSpan={isAdmin ? 6 : 5} className="text-center py-16 text-sm" style={{ color: 'var(--text-muted)' }}>No records found</td></tr>
              ) : (
                page?.records.map(r => (
                  <tr key={r.id} className="transition-colors hover:bg-white/2"
                    style={{ borderBottom: '1px solid var(--border)' }}>
                    <td className="px-5 py-4">
                      <p className="font-medium" style={{ color: 'var(--text)' }}>{r.notes || '—'}</p>
                      <p className="text-xs mt-0.5" style={{ color: 'var(--text-subtle)' }}>by {r.user?.name ?? 'Unknown'}</p>
                    </td>
                    <td className="px-5 py-4">
                      <Badge label={r.type} variant={r.type === 'INCOME' ? 'income' : 'expense'} />
                    </td>
                    <td className="px-5 py-4 font-semibold tabular-nums"
                      style={{ color: r.type === 'INCOME' ? 'var(--green)' : 'var(--red)' }}>
                      {r.type === 'INCOME' ? '+' : '-'}{formatCurrency(r.amount)}
                    </td>
                    <td className="px-5 py-4" style={{ color: 'var(--text-muted)' }}>{r.category}</td>
                    <td className="px-5 py-4" style={{ color: 'var(--text-muted)' }}>{formatDate(r.date)}</td>
                    {isAdmin && (
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-1">
                          <button onClick={() => { setEditing(r); setShowForm(true); }}
                            className="p-1.5 rounded-lg transition-colors hover:bg-white/10"
                            style={{ color: 'var(--text-muted)' }}>
                            <Pencil size={14} />
                          </button>
                          <button onClick={() => handleDelete(r.id)} disabled={deleting === r.id}
                            className="p-1.5 rounded-lg transition-colors hover:bg-red-500/15 disabled:opacity-40"
                            style={{ color: 'var(--text-muted)' }}
                            onMouseEnter={e => (e.currentTarget.style.color = 'var(--red)')}
                            onMouseLeave={e => (e.currentTarget.style.color = 'var(--text-muted)')}>
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {page && page.totalPages > 1 && (
          <div className="flex items-center justify-between">
            <p className="text-xs" style={{ color: 'var(--text-subtle)' }}>
              Page {page.page} of {page.totalPages}
            </p>
            <div className="flex gap-1">
              <button onClick={() => setCurrent(p => p - 1)} disabled={currentPage === 1}
                className="p-2 rounded-xl transition-colors disabled:opacity-30 hover:bg-white/5"
                style={{ color: 'var(--text-muted)', border: '1px solid var(--border)' }}>
                <ChevronLeft size={16} />
              </button>
              <button onClick={() => setCurrent(p => p + 1)} disabled={currentPage >= page.totalPages}
                className="p-2 rounded-xl transition-colors disabled:opacity-30 hover:bg-white/5"
                style={{ color: 'var(--text-muted)', border: '1px solid var(--border)' }}>
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>

      {showForm && (
        <RecordForm
          existing={editing}
          onClose={() => setShowForm(false)}
          onSaved={load}
        />
      )}
    </AppShell>
  );
}
