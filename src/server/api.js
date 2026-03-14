import { supabase } from "./config/supabaseClient.js";

export const api = {

  getUsers: async() => {
    const {data, error} = await supabase.auth.admin.listUsers()
    if (error) throw error;
    return data;
  },

  getUserById: async (user_id) => {
    const { data, error } = await supabase.auth.admin.getUserById(user_id)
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