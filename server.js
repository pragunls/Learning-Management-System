import express from 'express';
import { promises as fs } from 'fs';
import path from 'path';
import cors from 'cors';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const port = 3000;
const dataFilePath = path.join(__dirname, 'public', 'data', 'courses.json');

app.use(cors({
  origin: 'http://localhost:5173', // Adjust if Vite uses a different port
}));
app.use(express.json());

// Get all courses
app.get('/api/courses', async (req, res) => {
  try {
    const data = await fs.readFile(dataFilePath, 'utf8');
    const courses = JSON.parse(data);
    res.json(courses);
  } catch (err) {
    console.error('Error reading courses:', err);
    res.status(500).json({ error: 'Failed to read courses' });
  }
});

// Add a new course
app.post('/api/courses', async (req, res) => {
  try {
    const data = await fs.readFile(dataFilePath, 'utf8');
    const courses = JSON.parse(data);
    const newId = courses.length ? Math.max(...courses.map((c) => c.id)) + 1 : 1;
    const newCourse = { id: newId, ...req.body };
    courses.push(newCourse);
    await fs.writeFile(dataFilePath, JSON.stringify(courses, null, 2));
    res.json(courses);
  } catch (err) {
    console.error('Error adding course:', err);
    res.status(500).json({ error: 'Failed to add course' });
  }
});

// Update a course
app.put('/api/courses/:id', async (req, res) => {
  try {
    const data = await fs.readFile(dataFilePath, 'utf8');
    let courses = JSON.parse(data);
    const id = parseInt(req.params.id);
    courses = courses.map((course) =>
      course.id === id ? { id, ...req.body } : course
    );
    await fs.writeFile(dataFilePath, JSON.stringify(courses, null, 2));
    res.json(courses);
  } catch (err) {
    console.error('Error updating course:', err);
    res.status(500).json({ error: 'Failed to update course' });
  }
});

// Delete a course
app.delete('/api/courses/:id', async (req, res) => {
  try {
    const data = await fs.readFile(dataFilePath, 'utf8');
    let courses = JSON.parse(data);
    const id = parseInt(req.params.id);
    courses = courses.filter((course) => course.id !== id);
    await fs.writeFile(dataFilePath, JSON.stringify(courses, null, 2));
    res.json(courses);
  } catch (err) {
    console.error('Error deleting course:', err);
    res.status(500).json({ error: 'Failed to delete course' });
  }
});

app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});