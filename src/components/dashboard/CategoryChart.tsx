'use client';

import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import { CategoryData } from '@/lib/api';

const COLORS = ['#7c6af5', '#22c55e', '#f59e0b', '#ef4444', '#06b6d4', '#ec4899', '#8b5cf6', '#14b8a6'];

export default function CategoryChart({ data }: { data: CategoryData[] }) {
  // Merge tiny slices (< 1% of total) into "Other" so the chart stays readable
  const total = data.reduce((s, d) => s + d.total, 0);
  const threshold = total * 0.01;
  const visible: CategoryData[] = [];
  let otherTotal = 0;
  let otherCount = 0;

  data.forEach(d => {
    if (d.total >= threshold) {
      visible.push(d);
    } else {
      otherTotal += d.total;
      otherCount += d.count;
    }
  });
  if (otherTotal > 0) visible.push({ category: 'Other', total: otherTotal, count: otherCount });

  // Top 8 only to keep legend clean
  const chartData = visible.slice(0, 8);

  return (
    <div className="rounded-2xl p-5 border"
      style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
      <h3 className="font-semibold text-sm mb-1" style={{ color: 'var(--text)' }}>By Category</h3>

      <ResponsiveContainer width="100%" height={200}>
        <PieChart>
          <Pie
            data={chartData}
            dataKey="total"
            nameKey="category"
            cx="50%" cy="50%"
            innerRadius={55}
            outerRadius={85}
            paddingAngle={2}
          >
            {chartData.map((_, i) => (
              <Cell key={i} fill={COLORS[i % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip
            contentStyle={{ background: 'var(--surface-2)', border: '1px solid var(--border)', borderRadius: 12, color: 'var(--text)', fontSize: 12 }}
            formatter={(v) => [`$${Number(v).toLocaleString()}`]}
          />
        </PieChart>
      </ResponsiveContainer>

      {/* Custom legend — more compact than Recharts default */}
      <div className="flex flex-wrap gap-x-3 gap-y-1.5 mt-2">
        {chartData.map((d, i) => (
          <div key={d.category} className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full flex-shrink-0"
              style={{ background: COLORS[i % COLORS.length] }} />
            <span className="text-xs" style={{ color: 'var(--text-muted)' }}>{d.category}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
