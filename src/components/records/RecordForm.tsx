'use client';

import { useState } from 'react';
import { CreateRecord, records as recordsApi, FinancialRecord } from '@/lib/api';
import { X } from 'lucide-react';

const CATEGORIES = ['Salary', 'Freelance', 'Investment', 'Rent', 'Food', 'Transport', 'Healthcare', 'Entertainment', 'Utilities', 'Software', 'Other'];

interface Props {
  existing?: FinancialRecord;
  onClose: () => void;
  onSaved: () => void;
}

export default function RecordForm({ existing, onClose, onSaved }: Props) {
  const [form, setForm] = useState<CreateRecord>({
    amount:   existing?.amount   ?? 0,
    type:     existing?.type     ?? 'INCOME',
    category: existing?.category ?? 'Other',
    date:     existing?.date?.slice(0, 10) ?? new Date().toISOString().slice(0, 10),
    notes:    existing?.notes    ?? '',
  });
  const [saving, setSaving] = useState(false);
  const [error, setError]   = useState('');

  const set = (k: keyof CreateRecord, v: string | number) =>
    setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      if (existing) {
        await recordsApi.update(existing.id, form);
      } else {
        await recordsApi.create(form);
      }
      onSaved();
      onClose();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  const inputCls = "w-full rounded-xl px-4 py-2.5 text-sm outline-none";
  const inputStyle = { background: 'var(--surface-2)', border: '1px solid var(--border)', color: 'var(--text)' };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)' }}>
      <div className="w-full max-w-md rounded-2xl border p-6"
        style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold" style={{ color: 'var(--text)' }}>
            {existing ? 'Edit Record' : 'New Record'}
          </h2>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-white/10 transition-colors"
            style={{ color: 'var(--text-muted)' }}>
            <X size={18} />
          </button>
        </div>

        {error && (
          <div className="mb-4 px-4 py-2.5 rounded-xl text-sm border"
            style={{ background: 'rgba(239,68,68,0.08)', borderColor: 'rgba(239,68,68,0.3)', color: 'var(--red)' }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Type toggle */}
          <div className="flex rounded-xl overflow-hidden border" style={{ borderColor: 'var(--border)' }}>
            {(['INCOME', 'EXPENSE'] as const).map(t => (
              <button key={t} type="button" onClick={() => set('type', t)}
                className="flex-1 py-2.5 text-sm font-medium transition-colors"
                style={{
                  background: form.type === t ? (t === 'INCOME' ? 'rgba(34,197,94,0.15)' : 'rgba(239,68,68,0.15)') : 'var(--surface-2)',
                  color: form.type === t ? (t === 'INCOME' ? 'var(--green)' : 'var(--red)') : 'var(--text-muted)',
                }}>
                {t === 'INCOME' ? '↑ Income' : '↓ Expense'}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-muted)' }}>Amount ($)</label>
              <input type="number" min="0" step="0.01" value={form.amount} onChange={e => set('amount', parseFloat(e.target.value))} required
                className={inputCls} style={inputStyle} />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-muted)' }}>Date</label>
              <input type="date" value={form.date} onChange={e => set('date', e.target.value)} required
                className={inputCls} style={inputStyle} />
            </div>
            <div className="col-span-2">
              <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-muted)' }}>Category</label>
              <select value={form.category} onChange={e => set('category', e.target.value)}
                className={inputCls} style={inputStyle}>
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div className="col-span-2">
              <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-muted)' }}>Notes (optional)</label>
              <textarea value={form.notes ?? ''} onChange={e => set('notes', e.target.value)} rows={2}
                className={inputCls} style={{ ...inputStyle, resize: 'none' }} />
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose}
              className="flex-1 py-2.5 rounded-xl text-sm font-medium transition-colors"
              style={{ background: 'var(--surface-2)', color: 'var(--text-muted)', border: '1px solid var(--border)' }}>
              Cancel
            </button>
            <button type="submit" disabled={saving}
              className="flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all disabled:opacity-50"
              style={{ background: 'var(--accent)', color: '#fff' }}>
              {saving ? 'Saving…' : existing ? 'Save Changes' : 'Add Record'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
