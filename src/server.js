import { createClient } from "@supabase/supabase-js";
import dotenv from "dotenv";
import express from "express";

const env = dotenv.config().parsed || {}
const supabaseUrl = env.SUPABASE_URL;
const supabaseKey = env.SUPABASE_KEY;


if (!supabaseUrl || !supabaseKey) {
  throw new Error("Missing Supabase environment variables");
}

export const supabase = createClient(supabaseUrl, supabaseKey);
const app = express();
app.use(express.json());

// Example usage in API methods
// Pass userRole from your authentication/session logic
// Example: if (!hasPermission(user.role, 'create_course')) throw new Error('Forbidden');

export const api = {
  // USERS
  getUsers: async() => {
    const {data, error} = await supabase.auth.admin.listUsers()
    if (error) throw error;
    return data;
  },

  getUserById: async (user_id) => {
    const { data, error } = await supabase.auth.getUserById(user_id)
    if (error) throw error;
    return data;
  },
  createUser: async (email, password) => {
    if (!email || !password) {
      throw new Error("Email and password are required to create a user.");
    }

    // Use the Supabase Admin API to create a user and attach role as user_metadata
    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password
    });

    if (error) {
      console.error("Supabase admin.createUser error:", error);
      throw error;
    }

    // Return the created user object (or full data if shape differs)
    return data?.user || data;
  },

  getCourses: async () => {
    const { data, error } = await supabase
      .from('courses')
      .select('*'); 
      
    if (error) throw error;
    return data;
  },

  getCourseById: async (courseId) => {
    // FIX: Convert the string parameter (req.params.id) to an integer
    const numericCourseId = parseInt(courseId, 10); 
    
    // Check if conversion failed (e.g., if the ID was non-numeric)
    if (isNaN(numericCourseId)) {
        throw new Error("Invalid course ID format.");
    }
    
    const { data, error } = await supabase
      .from('courses')
      .select('*')
      // Use the correctly parsed numeric ID
      .eq('course_id', numericCourseId) 
      .single(); 

    if (error) throw error;
    return data;
  }, 

  createCourse: async (courseData) => {
    const { data, error } = await supabase
      .from('courses')
      .insert([courseData])
      .select();
      
    if (error) throw error;
    return data[0];
  },

  updateCourse: async (courseId, updates) => {
    const numericCourseId = parseInt(courseId, 10);
    if (isNaN(numericCourseId)) {
        throw new Error("Invalid course ID format.");
    }
    
    const { data, error } = await supabase
      .from('courses')
      .update(updates)
      .eq('course_id', numericCourseId)
      .select();
      
    if (error) {
        console.error(`Supabase Error updating course ${courseId}:`, error);
        throw error;
    }
    return data[0];
  },

  deleteCourse: async (courseId) => {
    // Note: It's good practice to ensure the ID is a number
    const numericCourseId = parseInt(courseId, 10);
    if (isNaN(numericCourseId)) {
        throw new Error("Invalid course ID format.");
    }
    
    const { error } = await supabase
      .from('courses')
      .delete() // The delete command
      .eq('course_id', numericCourseId); // The condition for deletion

    if (error) {
      console.error(`Supabase Error deleting course ${courseId}:`, error);
      throw error;
    }
    return true; // Return a success indicator
  }
};

// Test route to check API status
app.get("/api/test", (req, res) => {
  res.json({ status: "API is working!" });
});

// Example: expose getUsers API endpoint
app.get("/api/users", async (req, res) => {
  try {
    const users = await api.getUsers();
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create new user (superadmin only - role enforcement should be handled by auth middleware)
app.post('/api/users', async (req, res) => {
  try {
    const { email, password } = req.body;

    // basic validation
    if (!email || !password) {
      return res.status(400).json({ error: 'email and password are required' });
    }

    const created = await api.createUser(email, password);
    // created should be the user object returned by Supabase Admin API
    res.status(201).json({ user: created });
  } catch (err) {
    console.error('Error creating user:', err.message);
    res.status(400).json({ error: err.message });
  }
});

app.get("/api/courses", async (req, res) => {
  try {
    const courses = await api.getCourses();
    res.json(courses);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get("/api/courses/:id", async (req, res) => {
  try {
    // 1. Get the ID from the URL parameter
    const courseId = req.params.id;
    
    // 2. Call the data function
    const course = await api.getCourseById(courseId);
    
    if (!course) {
      // If Supabase returns null (no matching course)
      return res.status(404).json({ error: "Course not found." });
    }
    
    // 3. Send the single course object back
    res.json(course);
  } catch (err) {
    console.error(`Error fetching course ${req.params.id}:`, err.message);
    res.status(500).json({ error: "Failed to fetch course data." });
  }
});

app.post("/api/courses", async (req, res) => {
  try {
    const newCourse = await api.createCourse(req.body);
    res.status(201).json(newCourse);
  } catch (err) {
    console.error("Error creating course:", err.message);
    res.status(500).json({ error: "Failed to create course." });
  }
});

app.put("/api/courses/:id", async (req, res) => {
  try {
    const courseId = req.params.id; // Get ID from URL parameter
    
    // Call the database function
    const updatedCourse = await api.updateCourse(courseId, req.body);
    
    // Send the updated course object back
    res.json(updatedCourse);
  } catch (err) {
    console.error(`Error updating course ${req.params.id}:`, err.message);
    res.status(500).json({ error: "Failed to update course." });
  }
});

app.delete("/api/courses/:id", async (req, res) => {
  try {
    const courseId = req.params.id; // Get the ID from the URL parameter
    await api.deleteCourse(courseId);
    
    // Send a 204 No Content status, which is standard for successful deletions
    res.status(204).send(); 
  } catch (err) {
    console.error(`Error deleting course ${req.params.id}:`, err.message);
    res.status(500).json({ error: "Failed to delete course." });
  }
});


// Start server
const PORT = env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});