import { Router } from 'express';
import { and, asc, eq, gt, lt } from 'drizzle-orm';
import { db } from '../db/index.js';
import { lessons, registrations } from '../db/schema.js';
import { requireAdmin, requireAuth } from '../middleware/auth.js';

const router = Router();

// Összes óra + szabad helyek + aktuális látogató jelentkezése
router.get('/', requireAuth, async (req, res) => {
  try {
    const allLessons = await db.select().from(lessons).orderBy(asc(lessons.startTime));
    const allRegs = await db.select().from(registrations);

    const formatted = allLessons.map((lesson) => {
      const lessonRegs = allRegs.filter((r) => r.lessonId === lesson.id);
      const bookedCount = lessonRegs.length;
      const isRegistered = lessonRegs.some((r) => r.userId === req.user.id);

      return {
        ...lesson,
        bookedCount,
        isRegistered,
        freeSpots: Math.max(0, lesson.capacity - bookedCount),
      };
    });

    return res.json(formatted);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Nem sikerült betölteni az órákat.' });
  }
});

// Új óra létrehozása (Admin) + Teremütközés ellenőrzés
router.post('/', requireAuth, requireAdmin, async (req, res) => {
  try {
    const { subject, teacher, room, startTime, endTime, capacity } = req.body;
    const cap = Number(capacity);
    const start = new Date(startTime);
    const end = new Date(endTime);

    if (!subject?.trim() || !teacher?.trim() || !room?.trim() || !cap || cap < 1) {
      return res.status(400).json({ message: 'Minden mezőt érvényesen ki kell tölteni.' });
    }
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end <= start) {
      return res.status(400).json({ message: 'A befejezés időpontjának a kezdés után kell lennie.' });
    }

    const cleanRoom = room.trim();

    const conflicts = await db
      .select()
      .from(lessons)
      .where(
        and(
          eq(lessons.room, cleanRoom),
          lt(lessons.startTime, end),
          gt(lessons.endTime, start)
        )
      );

    if (conflicts.length > 0) {
      return res.status(409).json({
        message: `Teremütközés: a(z) ${cleanRoom} terem már foglalt ebben az időintervallumban.`,
        conflicts,
      });
    }

    const [inserted] = await db
      .insert(lessons)
      .values({
        subject: subject.trim(),
        teacher: teacher.trim(),
        room: cleanRoom,
        startTime: start,
        endTime: end,
        capacity: cap,
        createdBy: req.user.id,
      })
      .$returningId();

    const [created] = await db.select().from(lessons).where(eq(lessons.id, inserted.id));
    return res.status(201).json(created);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Hiba történt az óra létrehozásakor.' });
  }
});

// Óra törlése (Admin) - a kapcsolódó jelentkezések cascade módon törlődnek
router.delete('/:id', requireAuth, requireAdmin, async (req, res) => {
  try {
    const lessonId = Number(req.params.id);
    if (!Number.isInteger(lessonId)) {
      return res.status(400).json({ message: 'Érvénytelen óra azonosító.' });
    }

    const existing = await db.select().from(lessons).where(eq(lessons.id, lessonId));
    if (existing.length === 0) {
      return res.status(404).json({ message: 'A megadott óra nem található.' });
    }

    await db.delete(lessons).where(eq(lessons.id, lessonId));
    return res.json({ message: 'Az óra és a hozzá tartozó jelentkezések törölve lettek.' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Hiba történt az óra törlésekor.' });
  }
});

export default router;