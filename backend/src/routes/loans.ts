import { Router, Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { loans, books, members } from '../data/store';
import { Loan } from '../types';

const router = Router();

function resolveStatuses(): Loan[] {
  const now = new Date();
  return loans.map((loan) => {
    if (loan.status === 'active' && new Date(loan.dueDate) < now) {
      loan.status = 'overdue';
    }
    return loan;
  });
}

router.get('/', (req: Request, res: Response) => {
  const { status } = req.query as { status?: string };
  const all = resolveStatuses();
  if (status) {
    res.json(all.filter((l) => l.status === status));
    return;
  }
  res.json(all);
});

router.post('/', (req: Request, res: Response) => {
  const { bookId, memberId } = req.body as { bookId?: string; memberId?: string };

  if (!bookId || !memberId) {
    res.status(400).json({ error: 'bookId and memberId are required' });
    return;
  }

  const book = books.find((b) => b.id === bookId);
  if (!book) {
    res.status(404).json({ error: 'Book not found' });
    return;
  }

  const member = members.find((m) => m.id === memberId);
  if (!member) {
    res.status(404).json({ error: 'Member not found' });
    return;
  }

  if (book.availableCopies <= 0) {
    res.status(409).json({ error: 'No copies available for this book' });
    return;
  }

  const alreadyBorrowed = loans.find(
    (l) => l.bookId === bookId && l.memberId === memberId && l.status !== 'returned'
  );
  if (alreadyBorrowed) {
    res.status(409).json({ error: 'This member already has an active loan for this book' });
    return;
  }

  const borrowedDate = new Date();
  const dueDate = new Date(borrowedDate);
  dueDate.setDate(dueDate.getDate() + 14);

  const newLoan: Loan = {
    id: uuidv4(),
    bookId,
    memberId,
    borrowedDate: borrowedDate.toISOString(),
    dueDate: dueDate.toISOString(),
    status: 'active',
  };

  loans.push(newLoan);
  book.availableCopies -= 1;

  res.status(201).json(newLoan);
});

router.patch('/:id/return', (req: Request, res: Response) => {
  const loan = loans.find((l) => l.id === req.params.id);
  if (!loan) {
    res.status(404).json({ error: 'Loan not found' });
    return;
  }

  if (loan.status === 'returned') {
    res.status(409).json({ error: 'This loan has already been returned' });
    return;
  }

  loan.returnedDate = new Date().toISOString();
  loan.status = 'returned';

  const book = books.find((b) => b.id === loan.bookId);
  if (book) {
    book.availableCopies += 1;
  }

  res.json(loan);
});

export default router;
