import { useEffect, useState } from 'react';
import { Plus, RotateCcw, ArrowLeftRight, X, AlertTriangle } from 'lucide-react';
import { api } from '../api/client';
import { Loan, Book, Member } from '../types';

export default function Loans() {
  const [loans, setLoans] = useState<Loan[]>([]);
  const [books, setBooks] = useState<Book[]>([]);
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [selectedBook, setSelectedBook] = useState('');
  const [selectedMember, setSelectedMember] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [returningId, setReturningId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'active' | 'history'>('active');

  const fetchAll = () => {
    Promise.all([api.loans.list(), api.books.list(), api.members.list()]).then(
      ([l, b, m]) => {
        setLoans(l);
        setBooks(b);
        setMembers(m);
        setLoading(false);
      }
    );
  };

  useEffect(() => {
    fetchAll();
  }, []);

  const handleBorrow = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await api.loans.borrow({ bookId: selectedBook, memberId: selectedMember });
      setShowModal(false);
      setSelectedBook('');
      setSelectedMember('');
      fetchAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReturn = async (loanId: string) => {
    setReturningId(loanId);
    try {
      await api.loans.return(loanId);
      fetchAll();
    } finally {
      setReturningId(null);
    }
  };

  const getBook = (id: string) => books.find((b) => b.id === id);
  const getMember = (id: string) => members.find((m) => m.id === id);

  const activeLoans = loans.filter((l) => l.status !== 'returned');
  const history = loans.filter((l) => l.status === 'returned');
  const displayed = activeTab === 'active' ? activeLoans : history;

  const statusColors: Record<string, string> = {
    active: 'bg-green-100 text-green-700',
    overdue: 'bg-red-100 text-red-700',
    returned: 'bg-gray-100 text-gray-500',
  };

  const availableBooks = books.filter((b) => b.availableCopies > 0);

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Loans</h1>
          <p className="text-gray-500 text-sm mt-1">
            {activeLoans.length} active · {history.length} returned
          </p>
        </div>
        <button
          onClick={() => { setShowModal(true); setError(''); }}
          className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors"
        >
          <Plus size={16} />
          New Loan
        </button>
      </div>

      <div className="flex gap-1 mb-5 bg-gray-100 rounded-lg p-1 w-fit">
        {(['active', 'history'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-1.5 rounded-md text-sm font-medium capitalize transition-colors ${
              activeTab === tab
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {tab === 'active' ? `Active (${activeLoans.length})` : `History (${history.length})`}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : displayed.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-64 text-gray-400">
          <ArrowLeftRight size={48} className="mb-3 opacity-30" />
          <p className="text-sm">
            {activeTab === 'active' ? 'No active loans' : 'No loan history'}
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-gray-500 border-b border-gray-100 bg-gray-50">
                <th className="px-6 py-3 font-medium">Book</th>
                <th className="px-6 py-3 font-medium">Member</th>
                <th className="px-6 py-3 font-medium">Borrowed</th>
                <th className="px-6 py-3 font-medium">Due</th>
                <th className="px-6 py-3 font-medium">Status</th>
                {activeTab === 'active' && (
                  <th className="px-6 py-3 font-medium">Actions</th>
                )}
              </tr>
            </thead>
            <tbody>
              {displayed.map((loan) => {
                const book = getBook(loan.bookId);
                const member = getMember(loan.memberId);
                const isOverdue = loan.status === 'overdue';
                return (
                  <tr
                    key={loan.id}
                    className={`border-b border-gray-50 last:border-0 ${isOverdue ? 'bg-red-50/40' : 'hover:bg-gray-50'}`}
                  >
                    <td className="px-6 py-3">
                      <div className="flex items-center gap-2">
                        {isOverdue && <AlertTriangle size={14} className="text-red-500 shrink-0" />}
                        <span className="font-medium text-gray-900">{book?.title ?? loan.bookId}</span>
                      </div>
                    </td>
                    <td className="px-6 py-3 text-gray-600">{member?.name ?? loan.memberId}</td>
                    <td className="px-6 py-3 text-gray-500">
                      {new Date(loan.borrowedDate).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-3 text-gray-500">
                      {new Date(loan.dueDate).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-3">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-medium capitalize ${statusColors[loan.status]}`}>
                        {loan.status}
                      </span>
                    </td>
                    {activeTab === 'active' && (
                      <td className="px-6 py-3">
                        <button
                          onClick={() => handleReturn(loan.id)}
                          disabled={returningId === loan.id}
                          className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-medium rounded-lg disabled:opacity-50 transition-colors"
                        >
                          <RotateCcw size={12} />
                          {returningId === loan.id ? 'Returning…' : 'Return'}
                        </button>
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md mx-4">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <h2 className="font-semibold text-gray-900">New Loan</h2>
              <button
                onClick={() => setShowModal(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleBorrow} className="px-6 py-5 space-y-4">
              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-2.5 rounded-lg">
                  {error}
                </div>
              )}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Member <span className="text-red-500">*</span>
                </label>
                <select
                  required
                  value={selectedMember}
                  onChange={(e) => setSelectedMember(e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="">Select a member…</option>
                  {members.map((m) => (
                    <option key={m.id} value={m.id}>{m.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Book <span className="text-red-500">*</span>
                </label>
                <select
                  required
                  value={selectedBook}
                  onChange={(e) => setSelectedBook(e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="">Select a book…</option>
                  {availableBooks.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.title} ({b.availableCopies} available)
                    </option>
                  ))}
                </select>
                {availableBooks.length === 0 && (
                  <p className="text-xs text-red-500 mt-1">No books are currently available</p>
                )}
              </div>
              <p className="text-xs text-gray-400">Loan period: 14 days</p>
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 py-2.5 border border-gray-200 text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting || availableBooks.length === 0}
                  className="flex-1 py-2.5 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 disabled:opacity-50 transition-colors"
                >
                  {submitting ? 'Creating…' : 'Create Loan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
