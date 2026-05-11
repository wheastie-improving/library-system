import { useEffect, useState } from 'react';
import { BookOpen, Users, ArrowLeftRight, AlertTriangle } from 'lucide-react';
import { api } from '../api/client';
import { Stats, Loan, Book, Member } from '../types';

function StatCard({
  label,
  value,
  icon: Icon,
  color,
}: {
  label: string;
  value: number | string;
  icon: React.ElementType;
  color: string;
}) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5 flex items-center gap-4">
      <div className={`rounded-lg p-3 ${color}`}>
        <Icon size={20} className="text-white" />
      </div>
      <div>
        <p className="text-2xl font-bold text-gray-900">{value}</p>
        <p className="text-sm text-gray-500">{label}</p>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [recentLoans, setRecentLoans] = useState<Loan[]>([]);
  const [books, setBooks] = useState<Book[]>([]);
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.stats.get(),
      api.loans.list(),
      api.books.list(),
      api.members.list(),
    ]).then(([s, loans, b, m]) => {
      setStats(s);
      setRecentLoans(loans.slice(-5).reverse());
      setBooks(b);
      setMembers(m);
      setLoading(false);
    });
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const getBookTitle = (id: string) => books.find((b) => b.id === id)?.title ?? id;
  const getMemberName = (id: string) => members.find((m) => m.id === id)?.name ?? id;

  const statusColors: Record<string, string> = {
    active: 'bg-green-100 text-green-700',
    overdue: 'bg-red-100 text-red-700',
    returned: 'bg-gray-100 text-gray-600',
  };

  return (
    <div className="p-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500 text-sm mt-1">Library overview at a glance</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard
          label="Total Titles"
          value={stats!.totalBooks}
          icon={BookOpen}
          color="bg-indigo-500"
        />
        <StatCard
          label="Available Copies"
          value={stats!.availableBooks}
          icon={BookOpen}
          color="bg-emerald-500"
        />
        <StatCard
          label="Members"
          value={stats!.totalMembers}
          icon={Users}
          color="bg-sky-500"
        />
        <StatCard
          label="Active Loans"
          value={stats!.activeLoans}
          icon={ArrowLeftRight}
          color="bg-violet-500"
        />
      </div>

      {stats!.overdueLoans > 0 && (
        <div className="mb-6 flex items-center gap-3 bg-red-50 border border-red-200 rounded-xl px-5 py-3 text-red-700 text-sm font-medium">
          <AlertTriangle size={18} />
          {stats!.overdueLoans} overdue loan{stats!.overdueLoans > 1 ? 's' : ''} require attention
        </div>
      )}

      <div className="bg-white rounded-xl border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-100">
          <h2 className="font-semibold text-gray-900">Recent Loan Activity</h2>
        </div>
        {recentLoans.length === 0 ? (
          <p className="text-gray-400 text-sm text-center py-10">No loan activity yet</p>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-gray-500 border-b border-gray-100">
                <th className="px-6 py-3 font-medium">Book</th>
                <th className="px-6 py-3 font-medium">Member</th>
                <th className="px-6 py-3 font-medium">Borrowed</th>
                <th className="px-6 py-3 font-medium">Due</th>
                <th className="px-6 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {recentLoans.map((loan) => (
                <tr key={loan.id} className="border-b border-gray-50 last:border-0">
                  <td className="px-6 py-3 font-medium text-gray-900">{getBookTitle(loan.bookId)}</td>
                  <td className="px-6 py-3 text-gray-600">{getMemberName(loan.memberId)}</td>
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
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
