import { createClient } from "@supabase/supabase-js";
import dotenv from "dotenv";
import express from "express";

const env = dotenv.config().parsed || {}
const supabaseUrl = env.SUPABASE_URL;
const supabaseKey = env.SUPABASE_KEY;

console.log(supabaseKey);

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
    const { error } = await supabase.auth.signUp({
      email: email,
      password: password
    })
    if (error) throw error;
    return
  },

  getCourses: async () => {
    const { data, error } = await supabase
      .from('courses')
      .select('*'); 
      
    if (error) throw error;
    return data;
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

app.get("/api/courses", async (req, res) => {
  try {
    const courses = await api.getCourses();
    res.json(courses);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

);


// Start server
const PORT = env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});