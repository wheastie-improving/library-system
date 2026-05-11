import { Book, Member, Loan, Stats } from '../types';

const BASE = '/api';

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error((err as { error: string }).error ?? res.statusText);
  }
  return res.json() as Promise<T>;
}

export const api = {
  books: {
    list: (params?: { search?: string; genre?: string }) => {
      const qs = new URLSearchParams();
      if (params?.search) qs.set('search', params.search);
      if (params?.genre) qs.set('genre', params.genre);
      const q = qs.toString();
      return request<Book[]>(`/books${q ? `?${q}` : ''}`);
    },
    genres: () => request<string[]>('/books/genres'),
  },

  members: {
    list: () => request<Member[]>('/members'),
    create: (data: { name: string; email: string; phone: string }) =>
      request<Member>('/members', { method: 'POST', body: JSON.stringify(data) }),
  },

  loans: {
    list: (status?: string) =>
      request<Loan[]>(`/loans${status ? `?status=${status}` : ''}`),
    borrow: (data: { bookId: string; memberId: string }) =>
      request<Loan>('/loans', { method: 'POST', body: JSON.stringify(data) }),
    return: (loanId: string) =>
      request<Loan>(`/loans/${loanId}/return`, { method: 'PATCH' }),
  },

  stats: {
    get: () => request<Stats>('/stats'),
  },
};
