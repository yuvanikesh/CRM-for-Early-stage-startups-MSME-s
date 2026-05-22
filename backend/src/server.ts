import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import { query } from './db';
import userRoutes from './routes/users';
import courseRoutes from './routes/courses';
import unlockRoutes from './routes/unlocks';
import { initTelegramBot } from './telegram';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(helmet());
app.use(cors());
app.use(express.json());

app.get('/health', async (req, res) => {
  try {
    const result = await query('SELECT NOW()');
    res.status(200).json({ status: 'ok', timestamp: result.rows[0].now });
  } catch (error) {
    res.status(500).json({ status: 'error', message: 'Database connection failed' });
  }
});

app.use('/api/users', userRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/unlocks', unlockRoutes);

if (require.main === module) {
  initTelegramBot();
  app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
  });
}

export default app;
