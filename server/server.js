require('dotenv').config();
const express = require('express');
const authRouter = require('./routes/auth');
const coursesRouter = require('./routes/courses');
const authMiddleware = require('./middleware/auth');

const app = express();

app.use(express.json());

app.use('/api/auth', authRouter);
app.use('/api/courses', authMiddleware, coursesRouter);

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
