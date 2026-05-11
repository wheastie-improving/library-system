import express from 'express';
import cors from 'cors';
import booksRouter from './routes/books';
import membersRouter from './routes/members';
import loansRouter from './routes/loans';
import statsRouter from './routes/stats';

const app = express();
const PORT = process.env.PORT ?? 4000;

app.use(cors());
app.use(express.json());

app.use('/api/books', booksRouter);
app.use('/api/members', membersRouter);
app.use('/api/loans', loansRouter);
app.use('/api/stats', statsRouter);

app.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.listen(PORT, () => {
  console.log(`Library API running on http://localhost:${PORT}`);
});
