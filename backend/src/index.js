import express from 'express';
import cors from 'cors';
import 'dotenv/config';

import authRoutes from './routes/auth.js';
import lessonRoutes from './routes/lessons.js';
import registrationRoutes from './routes/registrations.js';

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/lessons', lessonRoutes);
app.use('/api/registrations', registrationRoutes);

const PORT = process.env.BACKEND_PORT || process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Szerver fut a http://localhost:${PORT} címen`);
});