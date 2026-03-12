import express from 'express';
import authRouter from './routes/auth.js';
import coursesRouter from './routes/courses.js';
import authMiddleware from './middleware/auth.js';
import dotenv from 'dotenv';

const env = dotenv.config({ path: ['.env.public', '.env.secret'] });
const app = express();

app.use(express.json());

app.use('/api/auth', authRouter);
app.use('/api/courses', authMiddleware, coursesRouter);

const PORT = env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
