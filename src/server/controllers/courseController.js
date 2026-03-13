import { api } from "../api.js";
import { ROLES } from "../middleware/roleMiddleware.js";


export const getCourses = async (req, res) => {
  try {
    const { user } = req;
    console.log('Getting courses for user:', { id: user.id, email: user.email, role: user.role });
    let courses;

    // Fetch courses based on the user's role.
    if (user.role === ROLES.SUPERADMIN) {
      // Superadmin gets all courses.
      courses = await api.getAllCourses();
    } else if (user.role === ROLES.TEACHER) {
      // Teacher gets courses where their email matches the instructor field.
      courses = await api.getCoursesByInstructor(user.email); 
    } else if (user.role === ROLES.STUDENT) {
      // Student gets courses they are enrolled in via the user_courses table.
      courses = await api.getAllCourses();
    } else {
      // Fallback for unrecognized roles.
      return res.status(403).json({ error: "Forbidden: User role not recognized." });
    }

    res.json(courses || []); // Ensure we always return an array.

  } catch (err) {
    console.error("Error in getCourses controller:", err.message);
    res.status(500).json({ error: "An error occurred while fetching courses." });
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
    // Pass the course data from the request body and the user object to the API.
    const newCourse = await api.createCourse(req.body, req.user);
    res.status(201).json(newCourse);
  } catch (err) {
    console.error("Error creating course:", err.message);
    res.status(500).json({ error: "Failed to create course." });
  }
};


export const updateCourse = async (req, res) => {
  try {
    const { user, params, body } = req;
    const courseId = params.id;
    const course = await api.getCourseById(courseId);

    if (!course) {
      return res.status(404).json({ error: "Course not found." });
    }

    // Authorization: Allow if superadmin or if the user's email matches the course's instructor.
    if (user.role !== ROLES.SUPERADMIN && course.instructor !== user.email) {
      return res.status(403).json({ error: "Forbidden: You are not the instructor of this course." });
    }

    const updatedCourse = await api.updateCourse(courseId, body);
    res.json(updatedCourse);
  } catch (err) {
    console.error(`Error updating course ${req.params.id}:`, err.message);
    res.status(500).json({ error: "Failed to update course." });
  }
};


export const deleteCourse = async (req, res) => {
  try {
    const { user, params } = req;
    const courseId = params.id;
    const course = await api.getCourseById(courseId);

    if (!course) {
      return res.status(404).json({ error: "Course not found." });
    }

    // Authorization: Allow if superadmin or if the user's email matches the course's instructor.
    if (user.role !== ROLES.SUPERADMIN && course.instructor !== user.email) {
      return res.status(403).json({ error: "Forbidden: You are not the instructor of this course." });
    }

    await api.deleteCourse(courseId);
    res.status(204).send(); // Standard success response for deletions.

  } catch (err) {
    console.error(`Error deleting course ${req.params.id}:`, err.message);
    res.status(500).json({ error: "Failed to delete course." });
  }
};
