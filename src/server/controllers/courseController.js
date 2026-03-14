import { api } from "../api.js";

export const getCourses = async (req, res) => {
  try {
    const courses = await api.getCourses();
    res.json(courses);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const getCourseById = async (req, res) => {
  try {
    const courseId = req.params.id;
    const course = await api.getCourseById(courseId);
    
    if (!course) {
      return res.status(404).json({ error: "Course not found." });
    }
    
    res.json(course);
  } catch (err) {
    console.error(`Error fetching course ${req.params.id}:`, err.message);
    res.status(500).json({ error: "Failed to fetch course data." });
  }
};

export const createCourse = async (req, res) => {
  try {
    const newCourse = await api.createCourse(req.body);
    res.status(201).json(newCourse);
  } catch (err) {
    console.error("Error creating course:", err.message);
    res.status(500).json({ error: "Failed to create course." });
  }
};

export const updateCourse = async (req, res) => {
  try {
    const courseId = req.params.id;
    const updatedCourse = await api.updateCourse(courseId, req.body);
    res.json(updatedCourse);
  } catch (err) {
    console.error(`Error updating course ${req.params.id}:`, err.message);
    res.status(500).json({ error: "Failed to update course." });
  }
};

export const deleteCourse = async (req, res) => {
  try {
    const courseId = req.params.id;
    await api.deleteCourse(courseId);
    res.status(204).send(); 
  } catch (err) {
    console.error(`Error deleting course ${req.params.id}:`, err.message);
    res.status(500).json({ error: "Failed to delete course." });
  }
};