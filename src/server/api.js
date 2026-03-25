import { supabase } from "./config/supabaseClient.js";

export const api = {

  // USER & AUTH FUNCTIONS
  userExists: async (email) => {
    let page = 1

    while (true) {
      const { data, error } = await supabase.auth.admin.listUsers({
        page,
        perPage: 100
      })
      if (error) throw error

      if (!data?.users?.length) return false

      if (data.users.some(u => u.email?.toLowerCase() === email.toLowerCase()))
        return true

      page++
    }
  },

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

  createUser: async (fullName, email, password) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data:
        {
          fullName: fullName
        }
      }
    });
    if (error) throw error;
    return data;
  },

  signOutUser: async () => {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
    return true;
  },

  updateUserRole: async (role, userId) => {
    const { data, error } = await supabase
      .from('profile')
      .update({ user_role: role })
      .eq('user_id', userId)
      .select('user_id, user_role')
      .single();
    if (error) throw error;
    return data;
  },

  getUserProfile: async (userId) => {
    const { data, error } = await supabase
      .from('profile')
      .select('user_role, full_name')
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
    console.log('Fetching all courses');
    const { data, error } = await supabase
      .from('courses')
      .select('*');
    if (error) {
      console.error('Error fetching all courses:', error);
      throw error;
    }
    console.log('Found courses:', data);
    return data;
  },

  getCoursesByInstructor: async (instructorEmail) => {
    console.log('Fetching courses for instructor:', instructorEmail);
    const { data, error } = await supabase
      .from('courses')
      .select('*')
      .eq('instructor', instructorEmail);
    if (error) {
      console.error('Error fetching instructor courses:', error);
      throw error;
    }
    console.log('Found instructor courses:', data);
    return data;
  },

  getEnrolledCourses: async (userId) => {
    console.log('Fetching enrolled courses for user:', userId);
    const { data: userCourses, error: userCoursesError } = await supabase
      .from('user_courses')
      .select('course_id')
      .eq('user_id', userId);

    if (userCoursesError) {
      console.error('Error fetching user course enrollments:', userCoursesError);
      throw userCoursesError;
    }
    console.log('Found user course enrollments:', userCourses);
    if (!userCourses || userCourses.length === 0) return [];

    const courseIds = userCourses.map(uc => uc.course_id);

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
        instructor: user.email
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
