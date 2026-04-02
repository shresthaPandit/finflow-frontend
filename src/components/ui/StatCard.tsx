import { LucideIcon } from 'lucide-react';

interface Props {
  label: string;
  value: string;
  sub?: string;
  icon: LucideIcon;
  color?: string;
  trend?: { value: string; up: boolean };
}

export default function StatCard({ label, value, sub, icon: Icon, color = 'var(--accent)', trend }: Props) {
  return (
    <div className="rounded-xl p-5 border transition-all hover:border-white/10 relative overflow-hidden group"
      style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>

      {/* Left accent bar */}
      <div className="absolute left-0 top-4 bottom-4 w-[2px] rounded-r-full transition-all"
        style={{ background: color, opacity: 0.7 }} />

      <div className="flex items-start justify-between mb-3 pl-3">
        <div className="flex items-center gap-2">
          <Icon size={14} style={{ color, opacity: 0.8 }} />
          <p className="text-xs font-semibold tracking-wider uppercase"
            style={{ color: 'var(--text-subtle)', letterSpacing: '0.08em' }}>
            {label}
          </p>
        </div>
        {trend && (
          <span className="text-xs font-medium mono px-1.5 py-0.5 rounded"
            style={{
              background: trend.up ? 'var(--green-dim)' : 'var(--red-dim)',
              color: trend.up ? 'var(--green)' : 'var(--red)',
            }}>
            {trend.up ? '+' : '−'} {trend.value}
          </span>
        )}
      </div>

      <p className="text-2xl font-bold tracking-tight mono pl-3" style={{ color: 'var(--text)' }}>
        {value}
      </p>
      {sub && (
        <p className="text-xs mt-1 pl-3 mono" style={{ color: 'var(--text-subtle)' }}>{sub}</p>
      )}
    </div>
  );
}
