import { supabase } from "./config/supabaseClient.js";

export const api = {

  // USER & AUTH FUNCTIONS
  getUsers: async () => {
    const { data, error } = await supabase.auth.admin.listUsers();
    if (error) throw error;
    return data;
  },

  getUserById: async (userId) => {
    const { data, error } = await supabase.auth.admin.getUserById(userId);
    if (error) throw error;
    return data;
  },

  signInUser: async (email, password) => {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    return data;
  },

  createUser: async (email, password) => {
    const { data, error } = await supabase.auth.signUp({ email, password });
    if (error) throw error;
    return data;
  },

  signOutUser: async () => {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
    return true;
  },
  
  getUserProfile: async (userId) => {
    const { data, error } = await supabase
      .from('profile')
      .select('user_role')
      .eq('user_id', userId)
      .single();
    if (error) throw error;
    return data;
  },

  verifyToken: async (req) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        throw new Error('Missing or invalid Authorization header');
    }
    const token = authHeader.split(' ')[1];
    const { data, error } = await supabase.auth.getUser(token);
    if (error) {
        throw new Error('Invalid token: ' + error.message);
    }
    return data.user;
  },


  // COURSES (CRUD functions)
  
  // Gets all courses, regardless of instructor (for superadmins)
  getAllCourses: async () => { 
    const { data, error } = await supabase
      .from('courses')
      .select('*');
    if (error) throw error;
    return data;
  },

  // Gets courses where the instructor email matches
  getCoursesByInstructor: async (instructorEmail) => {
    const { data, error } = await supabase
      .from('courses')
      .select('*')
      .eq('instructor', instructorEmail);
    if (error) throw error;
    return data;
  },

  // Gets courses a student is enrolled in
  getEnrolledCourses: async (userId) => {
    // 1. Get the list of course_ids the user is enrolled in from user_courses
    const { data: userCourses, error: userCoursesError } = await supabase
      .from('user_courses')
      .select('course_id')
      .eq('user_id', userId);

    if (userCoursesError) throw userCoursesError;
    if (!userCourses || userCourses.length === 0) return [];

    // 2. Extract just the course IDs into an array
    const courseIds = userCourses.map(uc => uc.course_id);

    // 3. Fetch all courses whose IDs are in that array
    const { data: courses, error: coursesError } = await supabase
      .from('courses')
      .select('*')
      .in('course_id', courseIds);

    if (coursesError) throw coursesError;
    return courses;
  },

  getCourseById: async (courseId) => {
    const { data, error } = await supabase
      .from('courses')
      .select('*')
      .eq('course_id', courseId)
      .single(); 
    if (error) throw error;
    return data;
  }, 

  // Creates a new course, setting the instructor field from the user object
  createCourse: async (courseData, user) => {
    const { data, error } = await supabase
      .from('courses')
      .insert([{ 
        ...courseData, 
        instructor: user.email // Set instructor email directly
      }])
      .select();
      
    if (error) throw error;
    return data[0];
  },

  updateCourse: async (courseId, updates) => {
    const { data, error } = await supabase
      .from('courses')
      .update(updates)
      .eq('course_id', courseId)
      .select();
      
    if (error) throw error;
    return data[0];
  },

  // Deletes a course and all associated student enrollments
  deleteCourse: async (courseId) => {
    // 1. Delete all enrollment records for this course from user_courses
    const { error: enrollError } = await supabase
      .from('user_courses')
      .delete()
      .eq('course_id', courseId);
    
    if (enrollError) {
      console.error(`Error deleting enrollments for course ${courseId}:`, enrollError);
      throw enrollError;
    }

    // 2. Delete the course itself from the courses table
    const { error: courseError } = await supabase
      .from('courses')
      .delete()
      .eq('course_id', courseId);

    if (courseError) {
      console.error(`Error deleting course ${courseId}:`, courseError);
      throw courseError;
    }
    
    return true; 
  }
};
