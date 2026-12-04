import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { db } from './index.js';
import { users } from './schema.js';

async function seed() {
  const passwordHash = await bcrypt.hash('Admin1234!', 10);
  await db
    .insert(users)
    .values({
      name: 'Iskola Admin',
      email: 'admin@iskola.hu',
      passwordHash,
      role: 'admin',
    })
    .onConflictDoNothing();

  console.log('Admin felhasználó kész: admin@iskola.hu / Admin1234!');
  process.exit(0);
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});