import { Router, Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { members } from '../data/store';

const router = Router();

router.get('/', (_req: Request, res: Response) => {
  res.json(members);
});

router.get('/:id', (req: Request, res: Response) => {
  const member = members.find((m) => m.id === req.params.id);
  if (!member) {
    res.status(404).json({ error: 'Member not found' });
    return;
  }
  res.json(member);
});

router.post('/', (req: Request, res: Response) => {
  const { name, email, phone } = req.body as {
    name?: string;
    email?: string;
    phone?: string;
  };

  if (!name || !email) {
    res.status(400).json({ error: 'name and email are required' });
    return;
  }

  const existing = members.find((m) => m.email === email);
  if (existing) {
    res.status(409).json({ error: 'A member with this email already exists' });
    return;
  }

  const newMember = {
    id: uuidv4(),
    name,
    email,
    phone: phone ?? '',
    memberSince: new Date().toISOString().split('T')[0],
  };

  members.push(newMember);
  res.status(201).json(newMember);
});

export default router;
