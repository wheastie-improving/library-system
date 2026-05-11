import { Router, Request, Response } from 'express';
import { books, members, loans } from '../data/store';

const router = Router();

router.get('/', (_req: Request, res: Response) => {
  const now = new Date();

  const activeLoans = loans.filter((l) => l.status !== 'returned').length;
  const overdueLoans = loans.filter(
    (l) => l.status !== 'returned' && new Date(l.dueDate) < now
  ).length;
  const availableBooks = books.reduce((sum, b) => sum + b.availableCopies, 0);
  const totalBookCopies = books.reduce((sum, b) => sum + b.totalCopies, 0);

  res.json({
    totalBooks: books.length,
    totalBookCopies,
    availableBooks,
    totalMembers: members.length,
    activeLoans,
    overdueLoans,
  });
});

export default router;
