import { createClient } from "@supabase/supabase-js";
import dotenv from "dotenv";
dotenv.config({path: '/.env'});
import express from "express";

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;

if (!supabaseUrl || !supabaseKey) {
  throw new Error("Missing Supabase environment variables");
}

export const supabase = createClient(supabaseUrl, supabaseKey);
const app = express();
app.use(express.json());

// RBAC helper function
export function hasPermission(userRole, action) {
  const permissions = {
    superadmin: [
      'assign_role', 'manage_users', 'manage_courses', 'view_courses', 'create_course', 'edit_course', 'view_videos', 'create_video', 'edit_video', 'delete_user', 'delete_course'
    ],
    teacher: [
      'manage_courses', 'view_courses', 'create_course', 'edit_course', 'view_videos', 'create_video', 'edit_video', 'delete_video'
    ],
    student: [
      'view_courses', 'view_videos'
    ]
  };
  return permissions[userRole]?.includes(action);
}

// Example usage in API methods
// Pass userRole from your authentication/session logic
// Example: if (!hasPermission(user.role, 'create_course')) throw new Error('Forbidden');

export const api = {
  // USERS
  getUsers: async() => {
    const {data, error} = await supabase.from("users").select("*")
    if (error) throw error;
    return data;
  },

  getUserById: async (user_id) => {
    const { data, error } = await supabase.from("users").select("*").eq("user_id", user_id).single();
    if (error) throw error;
    return data;
  },
  createUser: async (user, userRole) => {
    if (!hasPermission(userRole, 'manage_users')) throw new Error('Forbidden');
    const { data, error } = await supabase.from("users").insert([user]).single();
    if (error) throw error;
    return data;
  },
  updateUser: async (user_id, updates, userRole) => {
    // Only superadmin can assign roles
    if (updates.role && !hasPermission(userRole, 'assign_role')) throw new Error('Forbidden');
    if (!hasPermission(userRole, 'manage_users')) throw new Error('Forbidden');
    const { data, error } = await supabase.from("users").update(updates).eq("user_id", user_id).single();
    if (error) throw error;
    return data;
  },
  deleteUser: async (user_id, userRole) => {
    if (!hasPermission(userRole, 'delete_user')) throw new Error('Forbidden');
    // Prevent deleting other superadmins
    const { data: userToDelete, error: userError } = await supabase.from("users").select("role").eq("user_id", user_id).single();
    if (userError) throw userError;
    if (userToDelete?.role === 'superadmin') throw new Error('Cannot delete another superadmin');
    const { data, error } = await supabase.from("users").delete().eq("user_id", user_id);
    if (error) throw error;
    return data;
  },

  // COURSES
  getCourses: async () => {
    const { data, error } = await supabase.from("courses").select("*");
    if (error) throw error;
    return data;
  },
  getCourseById: async (course_id) => {
    const { data, error } = await supabase.from("courses").select("*").eq("course_id", course_id).single();
    if (error) throw error;
    return data;
  },
  createCourse: async (course, userRole) => {
    if (!hasPermission(userRole, 'create_course')) throw new Error('Forbidden');
    const { data, error } = await supabase.from("courses").insert([course]).single();
    if (error) throw error;
    return data;
  },
  updateCourse: async (course_id, updates, userRole) => {
    if (!hasPermission(userRole, 'edit_course')) throw new Error('Forbidden');
    const { data, error } = await supabase.from("courses").update(updates).eq("course_id", course_id).single();
    if (error) throw error;
    return data;
  },
  deleteCourse: async (course_id, userRole) => {
    if (!hasPermission(userRole, 'delete_course')) throw new Error('Forbidden');
    const { data, error } = await supabase.from("courses").delete().eq("course_id", course_id);
    if (error) throw error;
    return data;
  },

  // USER_COURSES
  getUserCourses: async () => {
    const { data, error } = await supabase.from("user_courses").select("*");
    if (error) throw error;
    return data;
  },
  getUserCoursesByUser: async (user_id) => {
    const { data, error } = await supabase.from("user_courses").select("*").eq("user_id", user_id);
    if (error) throw error;
    return data;
  },
  getUserCoursesByCourse: async (course_id) => {
    const { data, error } = await supabase.from("user_courses").select("*").eq("course_id", course_id);
    if (error) throw error;
    return data;
  },
  addUserCourse: async (userCourse, userRole) => {
    if (!hasPermission(userRole, 'manage_courses')) throw new Error('Forbidden');
    const { data, error } = await supabase.from("user_courses").insert([userCourse]).single();
    if (error) throw error;
    return data;
  },
  deleteUserCourse: async (user_id, course_id) => {
    const { data, error } = await supabase.from("user_courses").delete().eq("user_id", user_id).eq("course_id", course_id);
    if (error) throw error;
    return data;
  },

  // COURSE_VIDEOS
  getCourseVideos: async () => {
    const { data, error } = await supabase.from("course_videos").select("*");
    if (error) throw error;
    return data;
  },
  getVideosByCourse: async (course_id) => {
    const { data, error } = await supabase.from("course_videos").select("*").eq("course_id", course_id);
    if (error) throw error;
    return data;
  },
  getVideoById: async (video_id) => {
    const { data, error } = await supabase.from("course_videos").select("*").eq("video_id", video_id).single();
    if (error) throw error;
    return data;
  },
  addCourseVideo: async (video, userRole) => {
    if (!hasPermission(userRole, 'create_video')) throw new Error('Forbidden');
    const { data, error } = await supabase.from("course_videos").insert([video]).single();
    if (error) throw error;
    return data;
  },
  updateCourseVideo: async (video_id, updates, userRole) => {
    if (!hasPermission(userRole, 'edit_video')) throw new Error('Forbidden');
    const { data, error } = await supabase.from("course_videos").update(updates).eq("video_id", video_id).single();
    if (error) throw error;
    return data;
  },
  deleteCourseVideo: async (video_id, userRole) => {
    if (!hasPermission(userRole, 'delete_video')) throw new Error('Forbidden');
    const { data, error } = await supabase.from("course_videos").delete().eq("video_id", video_id);
    if (error) throw error;
    return data;
  },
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

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

