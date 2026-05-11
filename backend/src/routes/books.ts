import { Router, Request, Response } from 'express';
import { books } from '../data/store';

const router = Router();

router.get('/', (_req: Request, res: Response) => {
  const { search, genre } = _req.query as { search?: string; genre?: string };

  let result = [...books];

  if (search) {
    const q = search.toLowerCase();
    result = result.filter(
      (b) =>
        b.title.toLowerCase().includes(q) ||
        b.author.toLowerCase().includes(q) ||
        b.isbn.includes(q)
    );
  }

  if (genre) {
    result = result.filter((b) => b.genre === genre);
  }

  res.json(result);
});

router.get('/genres', (_req: Request, res: Response) => {
  const genres = [...new Set(books.map((b) => b.genre))].sort();
  res.json(genres);
});

router.get('/:id', (req: Request, res: Response) => {
  const book = books.find((b) => b.id === req.params.id);
  if (!book) {
    res.status(404).json({ error: 'Book not found' });
    return;
  }
  res.json(book);
});

export default router;
