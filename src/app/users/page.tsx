'use client';

import { useEffect, useState } from 'react';
import AppShell from '@/components/layout/AppShell';
import Badge from '@/components/ui/Badge';
import { users as usersApi, auth, User } from '@/lib/api';
import { formatDate } from '@/lib/utils';
import { useAuth } from '@/lib/auth-context';
import { Trash2, Shield, RefreshCw, Plus, X, Eye, EyeOff } from 'lucide-react';
import { useRouter } from 'next/navigation';

const ROLES = ['ADMIN', 'ANALYST', 'VIEWER'] as const;
type Role = typeof ROLES[number];

interface NewUserForm {
  name: string;
  email: string;
  password: string;
  role: Role;
}

export default function UsersPage() {
  const { user: me, isAdmin } = useAuth();
  const router = useRouter();
  const [list, setList]           = useState<User[]>([]);
  const [loading, setLoading]     = useState(true);
  const [error, setError]         = useState('');
  const [updating, setUpdating]   = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    if (!isAdmin) { router.replace('/dashboard'); return; }
    loadUsers();
  }, [isAdmin, router]);

  const loadUsers = async () => {
    setLoading(true);
    try { setList(await usersApi.getAll()); }
    catch (e: unknown) { setError(e instanceof Error ? e.message : 'Failed to load'); }
    finally { setLoading(false); }
  };

  const changeRole = async (id: string, role: Role) => {
    setUpdating(id);
    try { await usersApi.update(id, { role } as Parameters<typeof usersApi.update>[1]); loadUsers(); }
    catch (e: unknown) { setError(e instanceof Error ? e.message : 'Update failed'); }
    finally { setUpdating(null); }
  };

  const deleteUser = async (id: string, name: string) => {
    if (!confirm(`Delete user "${name}"? This cannot be undone.`)) return;
    setUpdating(id);
    try { await usersApi.remove(id); loadUsers(); }
    catch (e: unknown) { setError(e instanceof Error ? e.message : 'Delete failed'); }
    finally { setUpdating(null); }
  };

  const selectStyle = {
    background: 'var(--surface-2)', border: '1px solid var(--border)',
    color: 'var(--text)', borderRadius: 8, padding: '4px 8px', fontSize: 13,
  };

  return (
    <AppShell>
      <div className="p-8 space-y-6 animate-in">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold" style={{ color: 'var(--text)' }}>User Management</h1>
            <p className="text-sm mt-0.5" style={{ color: 'var(--text-muted)' }}>{list.length} users registered</p>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={loadUsers}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm transition-all"
              style={{ background: 'var(--surface-2)', color: 'var(--text-muted)', border: '1px solid var(--border)' }}>
              <RefreshCw size={14} />
              Refresh
            </button>
            <button onClick={() => setShowModal(true)}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all"
              style={{ background: 'var(--accent)', color: '#fff' }}>
              <Plus size={16} />
              Add User
            </button>
          </div>
        </div>

        {error && (
          <div className="rounded-xl px-4 py-3 text-sm border"
            style={{ background: 'rgba(239,68,68,0.08)', borderColor: 'rgba(239,68,68,0.3)', color: 'var(--red)' }}>
            {error}
          </div>
        )}

        <div className="rounded-2xl border overflow-hidden" style={{ borderColor: 'var(--border)' }}>
          <table className="w-full text-sm">
            <thead>
              <tr style={{ background: 'var(--surface-2)', borderBottom: '1px solid var(--border)' }}>
                {['User', 'Role', 'Joined', 'Actions'].map(h => (
                  <th key={h} className="text-left px-5 py-3 font-medium text-xs uppercase tracking-wider"
                    style={{ color: 'var(--text-subtle)' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array(4).fill(0).map((_, i) => (
                  <tr key={i} style={{ borderBottom: '1px solid var(--border)' }}>
                    {Array(4).fill(0).map((_, j) => (
                      <td key={j} className="px-5 py-4">
                        <div className="h-4 rounded animate-pulse"
                          style={{ background: 'var(--surface-2)', width: j === 0 ? '50%' : '30%' }} />
                      </td>
                    ))}
                  </tr>
                ))
              ) : list.length === 0 ? (
                <tr>
                  <td colSpan={4} className="text-center py-16 text-sm" style={{ color: 'var(--text-muted)' }}>
                    No users found
                  </td>
                </tr>
              ) : (
                list.map(u => (
                  <tr key={u.id} className="transition-colors hover:bg-white/2"
                    style={{ borderBottom: '1px solid var(--border)', opacity: updating === u.id ? 0.5 : 1 }}>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0"
                          style={{ background: 'var(--accent)', color: '#fff' }}>
                          {u.name[0].toUpperCase()}
                        </div>
                        <div>
                          <p className="font-medium flex items-center gap-1.5" style={{ color: 'var(--text)' }}>
                            {u.name}
                            {u.id === me?.id && (
                              <span className="text-xs px-1.5 py-0.5 rounded"
                                style={{ background: 'var(--accent)', color: '#fff', fontSize: 10 }}>you</span>
                            )}
                          </p>
                          <p className="text-xs" style={{ color: 'var(--text-subtle)' }}>{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      {u.id === me?.id ? (
                        <Badge label={u.role} variant={u.role.toLowerCase() as 'admin' | 'analyst' | 'viewer'} />
                      ) : (
                        <select value={u.role} onChange={e => changeRole(u.id, e.target.value as Role)}
                          style={selectStyle} disabled={updating === u.id}>
                          {ROLES.map(r => <option key={r} value={r}>{r}</option>)}
                        </select>
                      )}
                    </td>
                    <td className="px-5 py-4" style={{ color: 'var(--text-muted)' }}>{formatDate(u.createdAt)}</td>
                    <td className="px-5 py-4">
                      {u.id !== me?.id && (
                        <button onClick={() => deleteUser(u.id, u.name)} disabled={updating === u.id}
                          className="p-1.5 rounded-lg transition-colors hover:bg-red-500/15 disabled:opacity-40"
                          style={{ color: 'var(--text-muted)' }}
                          onMouseEnter={e => (e.currentTarget.style.color = 'var(--red)')}
                          onMouseLeave={e => (e.currentTarget.style.color = 'var(--text-muted)')}>
                          <Trash2 size={14} />
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="flex items-start gap-3 rounded-2xl p-4 border text-sm"
          style={{ background: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--text-muted)' }}>
          <Shield size={16} className="mt-0.5 flex-shrink-0" style={{ color: 'var(--accent)' }} />
          <p>ADMIN: full access — create, edit, delete records and manage users. ANALYST: read + filter only. VIEWER: read-only access to dashboard.</p>
        </div>
      </div>

      {showModal && (
        <AddUserModal
          onClose={() => setShowModal(false)}
          onCreated={() => { setShowModal(false); loadUsers(); }}
        />
      )}
    </AppShell>
  );
}

// ── Add User Modal ────────────────────────────────────────────────────────────

function AddUserModal({ onClose, onCreated }: { onClose: () => void; onCreated: () => void }) {
  const [form, setForm] = useState<NewUserForm>({ name: '', email: '', password: '', role: 'VIEWER' });
  const [showPw, setShowPw] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError]   = useState('');

  const set = (k: keyof NewUserForm, v: string) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      // Register the user
      await auth.register(form.name, form.email, form.password);

      // If role isn't VIEWER (default), update it via users API
      if (form.role !== 'VIEWER') {
        const all = await usersApi.getAll();
        const created = all.find(u => u.email === form.email);
        if (created) {
          await usersApi.update(created.id, { role: form.role } as Parameters<typeof usersApi.update>[1]);
        }
      }
      onCreated();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to create user');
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

        {/* Modal header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-lg font-semibold" style={{ color: 'var(--text)' }}>Add New User</h2>
            <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>Create an account and assign a role</p>
          </div>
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
          {/* Name */}
          <div>
            <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-muted)' }}>Full name</label>
            <input value={form.name} onChange={e => set('name', e.target.value)} required
              placeholder="Jane Smith"
              className={inputCls} style={inputStyle}
              onFocus={e => (e.target.style.borderColor = 'var(--accent)')}
              onBlur={e => (e.target.style.borderColor = 'var(--border)')} />
          </div>

          {/* Email */}
          <div>
            <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-muted)' }}>Email address</label>
            <input type="email" value={form.email} onChange={e => set('email', e.target.value)} required
              placeholder="jane@finance.com"
              className={inputCls} style={inputStyle}
              onFocus={e => (e.target.style.borderColor = 'var(--accent)')}
              onBlur={e => (e.target.style.borderColor = 'var(--border)')} />
          </div>

          {/* Password */}
          <div>
            <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-muted)' }}>Password</label>
            <div className="relative">
              <input type={showPw ? 'text' : 'password'} value={form.password}
                onChange={e => set('password', e.target.value)} required minLength={8}
                placeholder="Min. 8 characters"
                className={inputCls + ' pr-11'} style={inputStyle}
                onFocus={e => (e.target.style.borderColor = 'var(--accent)')}
                onBlur={e => (e.target.style.borderColor = 'var(--border)')} />
              <button type="button" onClick={() => setShowPw(p => !p)}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded"
                style={{ color: 'var(--text-muted)' }}>
                {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
          </div>

          {/* Role */}
          <div>
            <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-muted)' }}>Role</label>
            <div className="grid grid-cols-3 gap-2">
              {ROLES.map(r => {
                const colors: Record<string, string> = {
                  ADMIN: 'var(--accent)', ANALYST: 'var(--amber)', VIEWER: 'var(--text-muted)',
                };
                const active = form.role === r;
                return (
                  <button key={r} type="button" onClick={() => set('role', r)}
                    className="py-2 rounded-xl text-xs font-medium transition-all border"
                    style={{
                      background: active ? `${colors[r]}18` : 'var(--surface-2)',
                      borderColor: active ? colors[r] : 'var(--border)',
                      color: active ? colors[r] : 'var(--text-muted)',
                    }}>
                    {r}
                  </button>
                );
              })}
            </div>
            <p className="text-xs mt-2" style={{ color: 'var(--text-subtle)' }}>
              {form.role === 'ADMIN' && 'Full access — can manage records and users'}
              {form.role === 'ANALYST' && 'Read-only access — can view and filter records'}
              {form.role === 'VIEWER' && 'Dashboard only — sees high-level summaries'}
            </p>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-1">
            <button type="button" onClick={onClose}
              className="flex-1 py-2.5 rounded-xl text-sm font-medium transition-colors"
              style={{ background: 'var(--surface-2)', color: 'var(--text-muted)', border: '1px solid var(--border)' }}>
              Cancel
            </button>
            <button type="submit" disabled={saving}
              className="flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all disabled:opacity-50"
              style={{ background: 'var(--accent)', color: '#fff' }}>
              {saving ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-3.5 h-3.5 border-2 border-t-transparent border-white rounded-full animate-spin" />
                  Creating…
                </span>
              ) : 'Create User'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
