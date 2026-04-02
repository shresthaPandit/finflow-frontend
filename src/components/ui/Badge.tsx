import { cn } from '@/lib/utils';

const variants = {
  income:  { bg: 'rgba(34,197,94,0.12)',  text: '#22c55e' },
  expense: { bg: 'rgba(239,68,68,0.12)',  text: '#ef4444' },
  admin:   { bg: 'rgba(124,106,245,0.15)', text: '#9d8fff' },
  analyst: { bg: 'rgba(245,158,11,0.15)', text: '#f59e0b' },
  viewer:  { bg: 'rgba(100,116,139,0.15)', text: '#94a3b8' },
  default: { bg: 'rgba(255,255,255,0.07)', text: '#8b8fa8' },
};

type Variant = keyof typeof variants;

export default function Badge({ label, variant = 'default' }: { label: string; variant?: Variant }) {
  const v = variants[variant] ?? variants.default;
  return (
    <span className={cn('inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium')}
      style={{ background: v.bg, color: v.text }}>
      {label}
    </span>
  );
}
