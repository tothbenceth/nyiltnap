import { Router } from 'express';
import { and, asc, eq } from 'drizzle-orm';
import { db } from '../db/index.js';
import { lessons, registrations } from '../db/schema.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

// Saját jelentkezések ("Órarendem")
router.get('/mine', requireAuth, async (req, res) => {
  try {
    const rows = await db
      .select({
        registrationId: registrations.id,
        lessonId: lessons.id,
        subject: lessons.subject,
        teacher: lessons.teacher,
        room: lessons.room,
        startTime: lessons.startTime,
        endTime: lessons.endTime,
      })
      .from(registrations)
      .innerJoin(lessons, eq(registrations.lessonId, lessons.id))
      .where(eq(registrations.userId, req.user.id))
      .orderBy(asc(lessons.startTime));

    return res.json(rows);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Nem sikerült betölteni a saját órarendet.' });
  }
});

// Jelentkezés órára kapacitás-ellenőrzéssel
router.post('/:lessonId', requireAuth, async (req, res) => {
  try {
    const lessonId = Number(req.params.lessonId);
    if (!Number.isInteger(lessonId)) {
      return res.status(400).json({ message: 'Érvénytelen óra azonosító.' });
    }

    const [lesson] = await db.select().from(lessons).where(eq(lessons.id, lessonId));
    if (!lesson) {
      return res.status(404).json({ message: 'Az óra nem létezik.' });
    }

    const already = await db
      .select()
      .from(registrations)
      .where(and(eq(registrations.userId, req.user.id), eq(registrations.lessonId, lessonId)));

    if (already.length > 0) {
      return res.status(409).json({ message: 'Erre az órára már jelentkeztél.' });
    }

    const existingRegs = await db
      .select()
      .from(registrations)
      .where(eq(registrations.lessonId, lessonId));

    if (existingRegs.length >= lesson.capacity) {
      return res.status(409).json({ message: 'Ez az óra már betelt, nincs szabad hely.' });
    }

    const [inserted] = await db
      .insert(registrations)
      .values({ userId: req.user.id, lessonId })
      .$returningId();

    return res.status(201).json({
      message: 'Sikeres jelentkezés!',
      registration: { id: inserted.id, userId: req.user.id, lessonId },
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Hiba történt a jelentkezés során.' });
  }
});

// Jelentkezés visszamondása
router.delete('/:lessonId', requireAuth, async (req, res) => {
  try {
    const lessonId = Number(req.params.lessonId);
    const existing = await db
      .select()
      .from(registrations)
      .where(and(eq(registrations.userId, req.user.id), eq(registrations.lessonId, lessonId)));

    if (existing.length === 0) {
      return res.status(404).json({ message: 'Nem található aktív jelentkezés erre az órára.' });
    }

    await db
      .delete(registrations)
      .where(and(eq(registrations.userId, req.user.id), eq(registrations.lessonId, lessonId)));

    return res.json({ message: 'Jelentkezés visszamondva, a hely felszabadult.' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Hiba történt a visszamondás során.' });
  }
});

export default router;