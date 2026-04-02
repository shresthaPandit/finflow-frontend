import { FinancialRecord } from '@/lib/api';
import { formatCurrency, formatDate } from '@/lib/utils';
import { ArrowUpRight, ArrowDownRight } from 'lucide-react';

export default function RecentActivity({ records }: { records: FinancialRecord[] }) {
  return (
    <div className="rounded-xl border overflow-hidden" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
      <div className="px-5 py-4 border-b" style={{ borderColor: 'var(--border)', background: 'var(--surface-2)' }}>
        <h3 className="font-bold text-sm" style={{ color: 'var(--text)' }}>Recent Activity</h3>
      </div>
      <div className="px-5 py-3">
      {records.length === 0 ? (
        <p className="text-sm text-center py-8 mono" style={{ color: 'var(--text-muted)' }}>No records yet</p>
      ) : (
        <div className="space-y-0">
          {records.map(r => (
            <div key={r.id}
              className="flex items-center gap-3 py-3 border-b last:border-0 transition-colors hover:bg-white/[0.02] -mx-5 px-5"
              style={{ borderColor: 'var(--border)' }}>
              <div className="w-7 h-7 rounded-md flex items-center justify-center flex-shrink-0"
                style={{
                  background: r.type === 'INCOME' ? 'var(--green-dim)' : 'var(--red-dim)',
                }}>
                {r.type === 'INCOME'
                  ? <ArrowUpRight size={13} style={{ color: 'var(--green)' }} />
                  : <ArrowDownRight size={13} style={{ color: 'var(--red)' }} />}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold truncate" style={{ color: 'var(--text)' }}>{r.notes || r.category}</p>
                <p className="text-xs mono mt-0.5" style={{ color: 'var(--text-subtle)' }}>{r.category} · {formatDate(r.date)}</p>
              </div>
              <span className="text-xs font-bold tabular-nums mono"
                style={{ color: r.type === 'INCOME' ? 'var(--green)' : 'var(--red)' }}>
                {r.type === 'INCOME' ? '+' : '−'}{formatCurrency(r.amount)}
              </span>
            </div>
          ))}
        </div>
      )}
      </div>
    </div>
  );
}
