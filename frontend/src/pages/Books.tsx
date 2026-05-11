import { useEffect, useState } from 'react';
import { Search, BookOpen, Filter } from 'lucide-react';
import { api } from '../api/client';
import { Book } from '../types';

const genreColors: Record<string, string> = {
  'Classic Fiction': 'bg-amber-100 text-amber-700',
  'Dystopian Fiction': 'bg-red-100 text-red-700',
  'Science Fiction': 'bg-blue-100 text-blue-700',
  Fantasy: 'bg-purple-100 text-purple-700',
  'Philosophical Fiction': 'bg-teal-100 text-teal-700',
  'Coming-of-Age Fiction': 'bg-pink-100 text-pink-700',
};

const coverColors = [
  'bg-indigo-500',
  'bg-emerald-500',
  'bg-violet-500',
  'bg-sky-500',
  'bg-rose-500',
  'bg-amber-500',
  'bg-teal-500',
  'bg-orange-500',
  'bg-cyan-500',
  'bg-fuchsia-500',
];

export default function Books() {
  const [books, setBooks] = useState<Book[]>([]);
  const [genres, setGenres] = useState<string[]>([]);
  const [search, setSearch] = useState('');
  const [selectedGenre, setSelectedGenre] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchBooks = () => {
    setLoading(true);
    api.books
      .list({ search: search || undefined, genre: selectedGenre || undefined })
      .then((data) => {
        setBooks(data);
        setLoading(false);
      });
  };

  useEffect(() => {
    api.books.genres().then(setGenres);
  }, []);

  useEffect(() => {
    fetchBooks();
  }, [selectedGenre]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchBooks();
  };

  return (
    <div className="p-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Book Catalog</h1>
        <p className="text-gray-500 text-sm mt-1">{books.length} titles in the library</p>
      </div>

      <div className="flex gap-3 mb-6">
        <form onSubmit={handleSearch} className="flex-1 flex gap-2">
          <div className="relative flex-1 max-w-md">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search by title, author, or ISBN…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2.5 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors"
          >
            Search
          </button>
        </form>

        <div className="flex items-center gap-2">
          <Filter size={16} className="text-gray-400" />
          <select
            value={selectedGenre}
            onChange={(e) => setSelectedGenre(e.target.value)}
            className="border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="">All Genres</option>
            {genres.map((g) => (
              <option key={g} value={g}>{g}</option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : books.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-64 text-gray-400">
          <BookOpen size={48} className="mb-3 opacity-30" />
          <p className="text-sm">No books found</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {books.map((book, i) => (
            <div
              key={book.id}
              className="bg-white rounded-xl border border-gray-200 overflow-hidden hover:shadow-md transition-shadow"
            >
              <div className={`${coverColors[i % coverColors.length]} h-28 flex items-center justify-center`}>
                <BookOpen size={36} className="text-white opacity-60" />
              </div>
              <div className="p-4">
                <h3 className="font-semibold text-gray-900 text-sm leading-tight line-clamp-2 mb-1">
                  {book.title}
                </h3>
                <p className="text-gray-500 text-xs mb-3">{book.author} · {book.publishedYear}</p>
                <span
                  className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                    genreColors[book.genre] ?? 'bg-gray-100 text-gray-600'
                  }`}
                >
                  {book.genre}
                </span>
                <div className="mt-3 flex items-center justify-between">
                  <span className="text-xs text-gray-400">
                    {book.availableCopies}/{book.totalCopies} copies
                  </span>
                  <span
                    className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                      book.availableCopies > 0
                        ? 'bg-green-100 text-green-700'
                        : 'bg-red-100 text-red-600'
                    }`}
                  >
                    {book.availableCopies > 0 ? 'Available' : 'Unavailable'}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
