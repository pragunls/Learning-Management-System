import { createClient } from "@supabase/supabase-js";
import dotenv from "dotenv";
import express from "express";
// import jwt from 'jsonwebtoken';

const env = dotenv.config().parsed || {}
const supabaseUrl = env.SUPABASE_URL;
const supabaseKey = env.SUPABASE_KEY;


if (!supabaseUrl || !supabaseKey) {
  throw new Error("Missing Supabase environment variables");
}

export const supabase = createClient(supabaseUrl, supabaseKey);
const app = express();
app.use(express.json());


// const verifyToken = (requiredRole) => (req, res, next) => {
//     // 1. Check for token in header
//     const authHeader = req.headers.authorization;
//     if (!authHeader || !authHeader.startsWith('Bearer ')) {
//         return res.status(401).json({ error: 'Authentication required: Token missing or improperly formatted.' });
//     }

//     const token = authHeader.split(' ')[1];

//     try {
//         // 2. Decode and verify the token using your Supabase public key
//         // Note: Supabase JWTs are signed with a key that is often the public ANONYMOUS key
//         const decoded = jwt.verify(token, supabaseKey); // Use your loaded supabaseKey

//         // 3. Attach user data to the request object
//         req.user = {
//             id: decoded.sub, // Supabase user ID (UUID)
//             // Extract the role from the token payload (user_metadata)
//             role: decoded.user_metadata?.role || 'student' 
//         };

//         // 4. Check Authorization (if a role is required)
//         if (requiredRole && req.user.role !== requiredRole && !requiredRole.includes(req.user.role)) {
//             // Check if the user's role is in the list of required roles
//             const rolesArray = Array.isArray(requiredRole) ? requiredRole : [requiredRole];
//             if (!rolesArray.includes(req.user.role)) {
//                  return res.status(403).json({ error: `Forbidden: Access requires role ${rolesArray.join(' or ')}.` });
//             }
//         }

//         next(); // Proceed to the route handler
//     } catch (err) {
//         // Handle expired or invalid signatures
//         return res.status(401).json({ error: 'Invalid or expired token.' });
//     }
// };


export const api = {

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
  
  userExists: async (email) => {
    const { data, error } = await supabase.auth.admin.listUsers({
      email: email
    });

    if (error) {
      console.error("Supabase Admin listUsers error:", error);
      throw error;
    }

    if (!data.users) {
        return false;
    }
    
    const exists = data.users.some(user => user.email && user.email.toLowerCase() === email.toLowerCase());
    
    return exists;
    
},
  
  // Sign-in function
  signInUser: async (email, password) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email,
      password: password
    });

    if (error) {
      throw error;
    }
    return data;
  },
  
  // CreateUser function for new users
  createUser: async (email, password) => {
    if (!email || !password) {
      throw new Error("Email and password are required for registration.");
    }

    const { data, error } = await supabase.auth.signUp({
      email: email,
      password: password,
    });
    
    if (error) {
      console.error("Supabase auth.signUp error:", error);
      throw error;
    }

    return data;
  },

  // Logout function
  signOutUser: async (accessToken) => {
    // This function is currently not fully implemented with the JWT, 
    // but the Express route handles the header check.
    const { error } = await supabase.auth.signOut(accessToken);

    if (error) {
      console.error("Supabase signOut error:", error);
      throw error;
    }
    return true;
  },

  // COURSES (CRUD functions)
  getCourses: async () => {
    const { data, error } = await supabase
      .from('courses')
      .select('*'); 
      
    if (error) throw error;
    return data;
  },

  getCourseById: async (courseId) => {
    const numericCourseId = parseInt(courseId, 10); 
    if (isNaN(numericCourseId)) {
        throw new Error("Invalid course ID format.");
    }
    
    const { data, error } = await supabase
      .from('courses')
      .select('*')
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
    const numericCourseId = parseInt(courseId, 10);
    if (isNaN(numericCourseId)) {
        throw new Error("Invalid course ID format.");
    }
    
    const { error } = await supabase
      .from('courses')
      .delete()
      .eq('course_id', numericCourseId);

    if (error) {
      console.error(`Supabase Error deleting course ${courseId}:`, error);
      throw error;
    }
    return true; 
  }
};

// ----------------------------------------------------
// 2. EXPRESS ROUTES (The API Endpoints)
// ----------------------------------------------------

// FIX: Combined "Login-or-Register" Route
app.post("/api/auth/login", async (req, res) => {
  try {
    const { emailOrUsername, password } = req.body;
    const email = emailOrUsername; 

    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required." });
    }

    const userExists = await api.userExists(email);
    let sessionData;

    if (userExists) {
      // Logic for existing user (SIGN IN)
      try {
        sessionData = await api.signInUser(email, password);
        
        if (!sessionData || !sessionData.session) {
          // This should be unreachable if Supabase throws error correctly, but kept for safety
          return res.status(401).json({ error: "Invalid credentials or user not confirmed." });
        }
      } catch (e) {
        // CATCH 1: Catches specific sign-in failures (e.g., wrong password)
        console.error("Sign-In Failure:", e.message);
        return res.status(401).json({ error: e.message || "Invalid credentials." });
      }

    } else {
      // Logic for new user (REGISTER)
      try {
        // This is where the sign-up policy errors happen (e.g., weak password)
        sessionData = await api.createUser(email, password);
        
        if (!sessionData || !sessionData.session) {
          // Success: Account created, but requires confirmation
          return res.status(201).json({ 
              message: 'Account created! Please check your email to log in.',
              requiresConfirmation: true
          });
        }
      } catch (e) {
        // CATCH 2: Catches specific sign-up failures (e.g., policy violation, email already exists)
        console.error("Sign-Up Failure:", e.message);
        return res.status(400).json({ error: e.message || "Registration failed due to an authentication policy error." });
      }
    }

    // Success! (Login successful OR Registration successful and logged in)
    return res.json({ 
      user: sessionData.user, 
      session: sessionData.session,
      message: "Authentication successful" 
    });

  } catch (err) {
    // This outermost catch now ONLY handles catastrophic server errors (e.g., database connection down)
    console.error("FATAL Server Error:", err.message);
    res.status(500).json({ error: "An unexpected server error occurred." });
  }
});


app.post('/api/auth/register', async (req, res) => {
  try {
    const { email, password } = req.body;
    const created = await api.createUser(email, password);
    res.status(201).json({ 
        user: created.user,
        session: created.session,
        message: 'Registration successful! Please check your email to confirm.'
    });
  } catch (err) {
    console.error('Error creating user:', err.message);
    res.status(400).json({ error: err.message });
  }
});


app.get("/api/users", async (req, res) => {
  try {
    const users = await api.getUsers();
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: err.message });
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
    const courseId = req.params.id;
    const updatedCourse = await api.updateCourse(courseId, req.body);
    res.json(updatedCourse);
  } catch (err) {
    console.error(`Error updating course ${req.params.id}:`, err.message);
    res.status(500).json({ error: "Failed to update course." });
  }
});

app.delete("/api/courses/:id", async (req, res) => {
  try {
    const courseId = req.params.id;
    await api.deleteCourse(courseId);
    res.status(204).send(); 
  } catch (err) {
    console.error(`Error deleting course ${req.params.id}:`, err.message);
    res.status(500).json({ error: "Failed to delete course." });
  }
});

app.post("/api/auth/logout", async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1]; 

    if (!token) {
      return res.status(400).json({ error: "No token provided." });
    }

    await api.signOutUser(token);
    
    res.status(200).json({ message: "Logout successful." });
  } catch (err) {
    console.error(`Error during logout:`, err.message);
    res.status(500).json({ error: "Failed to sign out." });
  }
});


// Start server
const PORT = env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});