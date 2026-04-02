const BASE = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000';

function getToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('finflow_token');
}

async function request<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(`${BASE}${path}`, { ...options, headers });
  const json = await res.json();

  if (!res.ok) {
    throw new Error(json.message ?? 'Request failed');
  }
  return json.data ?? json;
}

// ── Auth ────────────────────────────────────────────────────────────────────
export const auth = {
  login: (email: string, password: string) =>
    request<{ token: string; user: User }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
  register: (name: string, email: string, password: string) =>
    request<{ token: string; user: User }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password }),
    }),
  me: () => request<User>('/api/auth/me'),
};

// ── Dashboard ────────────────────────────────────────────────────────────────
export const dashboard = {
  summary: () => request<DashboardSummary>('/api/dashboard/summary'),
  categories: () => request<CategoryData[]>('/api/dashboard/categories'),
  trends: (period: 'monthly' | 'weekly' = 'monthly') =>
    request<TrendData[]>(`/api/dashboard/trends?period=${period}`),
  recent: (limit = 8) => request<FinancialRecord[]>(`/api/dashboard/recent?limit=${limit}`),
};

// ── Records ──────────────────────────────────────────────────────────────────
export const records = {
  getAll: (params?: RecordParams) => {
    const qs = new URLSearchParams(params as Record<string, string>).toString();
    return request<RecordsPage>(`/api/records${qs ? '?' + qs : ''}`);
  },
  getById: (id: string) => request<FinancialRecord>(`/api/records/${id}`),
  create: (data: CreateRecord) =>
    request<FinancialRecord>('/api/records', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: string, data: Partial<CreateRecord>) =>
    request<FinancialRecord>(`/api/records/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  remove: (id: string) => request<void>(`/api/records/${id}`, { method: 'DELETE' }),
};

// ── AI ───────────────────────────────────────────────────────────────────────
export const ai = {
  insights: () => request<string[]>('/api/ai/insights'),
  chat: (message: string, history: ChatMessage[]) =>
    request<{ reply: string }>('/api/ai/chat', {
      method: 'POST',
      body: JSON.stringify({ message, history }),
    }),
};

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

// ── Users ────────────────────────────────────────────────────────────────────
export const users = {
  getAll: () => request<User[]>('/api/users'),
  getById: (id: string) => request<User>(`/api/users/${id}`),
  update: (id: string, data: Partial<UpdateUser>) =>
    request<User>(`/api/users/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  remove: (id: string) => request<void>(`/api/users/${id}`, { method: 'DELETE' }),
};

// ── Types ────────────────────────────────────────────────────────────────────
export interface User {
  id: string;
  name: string;
  email: string;
  role: 'ADMIN' | 'ANALYST' | 'VIEWER';
  createdAt: string;
}

export interface FinancialRecord {
  id: string;
  amount: number;
  type: 'INCOME' | 'EXPENSE';
  category: string;
  date: string;
  notes?: string | null;
  status: string;
  createdAt: string;
  userId: string;
  user?: { id: string; name: string; email: string };
}

export interface DashboardSummary {
  totalIncome: number;
  totalExpenses: number;
  netBalance: number;
  totalRecords: number;
}

export interface CategoryData {
  category: string;
  total: number;
  count: number;
}

export interface TrendData {
  period: string;
  income: number;
  expenses: number;
}

export interface RecordsPage {
  records: FinancialRecord[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface RecordParams {
  page?: string;
  limit?: string;
  type?: string;
  category?: string;
  search?: string;
}

export interface CreateRecord {
  amount: number;
  type: 'INCOME' | 'EXPENSE';
  category: string;
  date: string;
  notes?: string;
}

export interface UpdateUser {
  name: string;
  email: string;
  role: 'ADMIN' | 'ANALYST' | 'VIEWER';
}
