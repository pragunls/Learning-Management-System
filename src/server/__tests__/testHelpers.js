/**
 * Test Helpers for API Tests
 * Provides utility functions for setting up test scenarios
 */

/**
 * Create a mock user object for testing
 */
export const createMockUser = (overrides = {}) => {
  return {
    id: 'user123',
    email: 'test@example.com',
    role: 'student',
    ...overrides,
  };
};

/**
 * Create a mock course object for testing
 */
export const createMockCourse = (overrides = {}) => {
  return {
    course_id: 1,
    title: 'Test Course',
    description: 'This is a test course',
    instructor: 'teacher@example.com',
    youtubeLinks: [
      { title: 'Video 1', url: 'https://youtube.com/watch?v=123' },
    ],
    ...overrides,
  };
};

/**
 * Create a mock authentication token
 */
export const createMockToken = (user = null) => {
  if (user) {
    // In a real scenario, this would be a properly signed JWT
    return `Bearer mock_token_for_${user.id}_${user.email}`;
  }
  return 'Bearer mock_jwt_token_here';
};

/**
 * Helper to check common error response formats
 */
export const expectErrorResponse = (response, expectedStatus) => {
  expect(response.status).toBe(expectedStatus);
  expect(response.body).toHaveProperty('error');
  expect(typeof response.body.error).toBe('string');
};

/**
 * Helper to check successful course response
 */
export const expectCourseResponse = (response, expectedStatus = 200) => {
  expect(response.status).toBe(expectedStatus);
  expect(response.body).toHaveProperty('course_id');
  expect(response.body).toHaveProperty('title');
  expect(response.body).toHaveProperty('description');
};

/**
 * Helper to check authentication required response
 */
export const expectAuthRequired = (response) => {
  expect(response.status).toBe(401);
  expect(response.body).toHaveProperty('error');
};

/**
 * Helper to check authorization denied response
 */
export const expectAuthDenied = (response) => {
  expect([403, 401]).toContain(response.status);
  if (response.status === 403) {
    expect(response.body).toHaveProperty('error');
  }
};

/**
 * Common test data constants
 */
export const TEST_USERS = {
  SUPERADMIN: {
    id: 'admin123',
    email: 'admin@example.com',
    role: 'superadmin',
  },
  TEACHER: {
    id: 'teacher123',
    email: 'teacher@example.com',
    role: 'teacher',
  },
  STUDENT: {
    id: 'student123',
    email: 'student@example.com',
    role: 'student',
  },
};

/**
 * Sample course data for testing
 */
export const SAMPLE_COURSE_DATA = {
  title: 'Introduction to Web Development',
  description: 'Learn the fundamentals of web development',
  youtubeLinks: [
    {
      title: 'Getting Started',
      url: 'https://www.youtube.com/watch?v=example1',
    },
    {
      title: 'HTML Basics',
      url: 'https://www.youtube.com/watch?v=example2',
    },
  ],
};

export const INVALID_COURSE_DATA = {
  // Missing required fields
  youtubeLinks: [],
};

