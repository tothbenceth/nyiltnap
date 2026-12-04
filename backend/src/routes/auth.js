import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { eq } from 'drizzle-orm';
import { db } from '../db/index.js';
import { users } from '../db/schema.js';

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-me';

router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'E-mail cím és jelszó megadása kötelező.' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existing = await db.select().from(users).where(eq(users.email, normalizedEmail));
    if (existing.length > 0) {
      return res.status(409).json({ message: 'Ezzel az e-mail címmel már létezik fiók.' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const [inserted] = await db
      .insert(users)
      .values({
        name: (name || normalizedEmail.split('@')[0]).trim(),
        email: normalizedEmail,
        passwordHash,
        role: 'visitor',
      })
      .$returningId();

    const safeUser = {
      id: inserted.id,
      name: (name || normalizedEmail.split('@')[0]).trim(),
      email: normalizedEmail,
      role: 'visitor',
    };

    const token = jwt.sign(safeUser, JWT_SECRET, { expiresIn: '7d' });
    return res.status(201).json({ token, user: safeUser });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Hiba történt a regisztráció során.' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Add meg az e-mail címed és a jelszavad.' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const [user] = await db.select().from(users).where(eq(users.email, normalizedEmail));
    if (!user) {
      return res.status(401).json({ message: 'Hibás e-mail cím vagy jelszó.' });
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      return res.status(401).json({ message: 'Hibás e-mail cím vagy jelszó.' });
    }

    const safeUser = { id: user.id, name: user.name, email: user.email, role: user.role };
    const token = jwt.sign(safeUser, JWT_SECRET, { expiresIn: '7d' });
    return res.json({ token, user: safeUser });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Hiba történt a bejelentkezés során.' });
  }
});

export default router;