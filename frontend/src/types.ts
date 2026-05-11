export interface Book {
  id: string;
  title: string;
  author: string;
  isbn: string;
  genre: string;
  totalCopies: number;
  availableCopies: number;
  publishedYear: number;
}

export interface Member {
  id: string;
  name: string;
  email: string;
  phone: string;
  memberSince: string;
}

export interface Loan {
  id: string;
  bookId: string;
  memberId: string;
  borrowedDate: string;
  dueDate: string;
  returnedDate?: string;
  status: 'active' | 'returned' | 'overdue';
}

export interface Stats {
  totalBooks: number;
  totalBookCopies: number;
  availableBooks: number;
  totalMembers: number;
  activeLoans: number;
  overdueLoans: number;
}
