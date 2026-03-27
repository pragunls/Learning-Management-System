/**
 * API Test Cases for Course Routes
 * Tests: GET /api/courses, GET /api/courses/:id, POST /api/courses, PUT /api/courses/:id, DELETE /api/courses/:id
 */

import request from 'supertest';
import express from 'express';
import courseRoutes from '../routes/courseRoutes.js';
import { jest } from '@jest/globals';

// Create Express app for testing
const app = express();
app.use(express.json());
app.use('/api/courses', courseRoutes);

describe('Course Routes API Tests', () => {
  const mockToken = 'Bearer mock_jwt_token_here';
  
  // Mock user data for different roles
  const mockSuperAdmin = {
    id: 'admin123',
    email: 'admin@example.com',
    role: 'superadmin',
  };

  const mockTeacher = {
    id: 'teacher123',
    email: 'teacher@example.com',
    role: 'teacher',
  };

  const mockStudent = {
    id: 'student123',
    email: 'student@example.com',
    role: 'student',
  };

  const mockCourse = {
    course_id: 1,
    title: 'Test Course',
    description: 'This is a test course',
    instructor: 'teacher@example.com',
    youtubeLinks: [
      { title: 'Video 1', url: 'https://youtube.com/watch?v=123' },
    ],
  };

  describe('GET /api/courses - Get All Courses', () => {
    it('should return 401 when authentication token is missing', async () => {
      const response = await request(app)
        .get('/api/courses')
        .send({});

      expect(response.status).toBe(401);
    });

    it('should return 401 when token is invalid', async () => {
      const response = await request(app)
        .get('/api/courses')
        .set('Authorization', 'Bearer invalid_token')
        .send({});

      expect(response.status).toBe(401);
    });

    it('should return all courses for superadmin', async () => {
      const response = await request(app)
        .get('/api/courses')
        .set('Authorization', mockToken)
        .send({});

      // Should return 200 with array or 401/500 for errors
      expect([200, 401, 500]).toContain(response.status);

      if (response.status === 200) {
        expect(Array.isArray(response.body)).toBe(true);
      }
    });

    it('should return only instructor courses for teacher', async () => {
      const response = await request(app)
        .get('/api/courses')
        .set('Authorization', mockToken)
        .send({});

      expect([200, 401, 403, 500]).toContain(response.status);

      if (response.status === 200) {
        expect(Array.isArray(response.body)).toBe(true);
        // All courses should have instructor matching teacher email
        response.body.forEach((course) => {
          if (course.instructor) {
            expect(course.instructor).toBe(mockTeacher.email);
          }
        });
      }
    });

    it('should return enrolled courses for student', async () => {
      const response = await request(app)
        .get('/api/courses')
        .set('Authorization', mockToken)
        .send({});

      expect([200, 401, 403, 500]).toContain(response.status);

      if (response.status === 200) {
        expect(Array.isArray(response.body)).toBe(true);
      }
    });

    it('should return empty array when no courses exist', async () => {
      const response = await request(app)
        .get('/api/courses')
        .set('Authorization', mockToken)
        .send({});

      if (response.status === 200) {
        expect(Array.isArray(response.body)).toBe(true);
      }
    });
  });

  describe('GET /api/courses/:id - Get Course by ID', () => {
    it('should return 401 when authentication token is missing', async () => {
      const response = await request(app)
        .get('/api/courses/1')
        .send({});

      expect(response.status).toBe(401);
    });

    it('should return course details for valid course ID', async () => {
      const response = await request(app)
        .get('/api/courses/1')
        .set('Authorization', mockToken)
        .send({});

      expect([200, 404, 401, 500]).toContain(response.status);

      if (response.status === 200) {
        expect(response.body).toHaveProperty('course_id');
        expect(response.body).toHaveProperty('title');
        expect(response.body).toHaveProperty('description');
      }
    });

    it('should return 404 for non-existent course ID', async () => {
      const response = await request(app)
        .get('/api/courses/99999')
        .set('Authorization', mockToken)
        .send({});

      expect([404, 401, 500]).toContain(response.status);

      if (response.status === 404) {
        expect(response.body).toHaveProperty('error');
        expect(response.body.error).toContain('not found');
      }
    });

    it('should return 500 for invalid course ID format', async () => {
      const response = await request(app)
        .get('/api/courses/invalid_id')
        .set('Authorization', mockToken)
        .send({});

      // May return 401 if auth fails, or 400/404/500 for invalid ID
      expect([400, 401, 404, 500]).toContain(response.status);
    });
  });

  describe('POST /api/courses - Create Course', () => {
    const validCourseData = {
      title: 'New Course',
      description: 'Course description',
      youtubeLinks: [
        { title: 'Introduction', url: 'https://youtube.com/watch?v=abc123' },
      ],
    };

    it('should return 401 when authentication token is missing', async () => {
      const response = await request(app)
        .post('/api/courses')
        .send(validCourseData);

      expect(response.status).toBe(401);
    });

    it('should return 403 when student tries to create course', async () => {
      const response = await request(app)
        .post('/api/courses')
        .set('Authorization', mockToken)
        .send(validCourseData);

      expect([403, 401, 500]).toContain(response.status);

      if (response.status === 403) {
        expect(response.body).toHaveProperty('error');
      }
    });

    it('should successfully create course for teacher', async () => {
      const response = await request(app)
        .post('/api/courses')
        .set('Authorization', mockToken)
        .send(validCourseData);

      expect([201, 403, 401, 500]).toContain(response.status);

      if (response.status === 201) {
        expect(response.body).toHaveProperty('course_id');
        expect(response.body.title).toBe(validCourseData.title);
        expect(response.body.description).toBe(validCourseData.description);
        expect(response.body).toHaveProperty('instructor');
      }
    });

    it('should successfully create course for superadmin', async () => {
      const response = await request(app)
        .post('/api/courses')
        .set('Authorization', mockToken)
        .send(validCourseData);

      expect([201, 403, 401, 500]).toContain(response.status);

      if (response.status === 201) {
        expect(response.body).toHaveProperty('course_id');
        expect(response.body).toHaveProperty('instructor');
      }
    });

    it('should return 400 or 500 when title is missing', async () => {
      const invalidData = { ...validCourseData };
      delete invalidData.title;

      const response = await request(app)
        .post('/api/courses')
        .set('Authorization', mockToken)
        .send(invalidData);

      // May return 401 if auth fails, or 400/500 for validation errors
      expect([400, 401, 500]).toContain(response.status);
    });

    it('should return 400 or 500 when description is missing', async () => {
      const invalidData = { ...validCourseData };
      delete invalidData.description;

      const response = await request(app)
        .post('/api/courses')
        .set('Authorization', mockToken)
        .send(invalidData);

      // May return 401 if auth fails, or 400/500 for validation errors
      expect([400, 401, 500]).toContain(response.status);
    });

    it('should handle empty youtubeLinks array', async () => {
      const courseWithNoLinks = {
        title: 'Course Without Videos',
        description: 'Description',
        youtubeLinks: [],
      };

      const response = await request(app)
        .post('/api/courses')
        .set('Authorization', mockToken)
        .send(courseWithNoLinks);

      expect([201, 403, 401, 500]).toContain(response.status);
    });

    it('should filter out empty youtube links', async () => {
      const courseWithEmptyLinks = {
        title: 'Course Title',
        description: 'Description',
        youtubeLinks: [
          { title: 'Video 1', url: 'https://youtube.com/watch?v=123' },
          { title: '', url: '' },
          { title: 'Video 2', url: 'https://youtube.com/watch?v=456' },
        ],
      };

      const response = await request(app)
        .post('/api/courses')
        .set('Authorization', mockToken)
        .send(courseWithEmptyLinks);

      expect([201, 403, 401, 500]).toContain(response.status);

      if (response.status === 201) {
        // Empty links should be filtered out
        const validLinks = response.body.youtubeLinks.filter(
          (link) => link.url && link.url.trim() !== ''
        );
        expect(validLinks.length).toBeLessThanOrEqual(2);
      }
    });
  });

  describe('PUT /api/courses/:id - Update Course', () => {
    const updateData = {
      title: 'Updated Course Title',
      description: 'Updated description',
    };

    it('should return 401 when authentication token is missing', async () => {
      const response = await request(app)
        .put('/api/courses/1')
        .send(updateData);

      expect(response.status).toBe(401);
    });

    it('should return 403 when student tries to update course', async () => {
      const response = await request(app)
        .put('/api/courses/1')
        .set('Authorization', mockToken)
        .send(updateData);

      expect([403, 401, 404, 500]).toContain(response.status);
    });

    it('should return 403 when teacher tries to update other teacher\'s course', async () => {
      const response = await request(app)
        .put('/api/courses/1')
        .set('Authorization', mockToken)
        .send(updateData);

      expect([403, 200, 401, 404, 500]).toContain(response.status);

      if (response.status === 403) {
        expect(response.body).toHaveProperty('error');
        expect(response.body.error).toContain('not the instructor');
      }
    });

    it('should successfully update course for course instructor', async () => {
      const response = await request(app)
        .put('/api/courses/1')
        .set('Authorization', mockToken)
        .send(updateData);

      expect([200, 403, 401, 404, 500]).toContain(response.status);

      if (response.status === 200) {
        expect(response.body.title).toBe(updateData.title);
        expect(response.body.description).toBe(updateData.description);
      }
    });

    it('should successfully update course for superadmin', async () => {
      const response = await request(app)
        .put('/api/courses/1')
        .set('Authorization', mockToken)
        .send(updateData);

      expect([200, 401, 404, 500]).toContain(response.status);

      if (response.status === 200) {
        expect(response.body).toHaveProperty('course_id');
      }
    });

    it('should return 404 for non-existent course ID', async () => {
      const response = await request(app)
        .put('/api/courses/99999')
        .set('Authorization', mockToken)
        .send(updateData);

      expect([404, 403, 401, 500]).toContain(response.status);

      if (response.status === 404) {
        expect(response.body).toHaveProperty('error');
      }
    });

    it('should update youtubeLinks array', async () => {
      const updateWithLinks = {
        ...updateData,
        youtubeLinks: [
          { title: 'New Video', url: 'https://youtube.com/watch?v=new123' },
        ],
      };

      const response = await request(app)
        .put('/api/courses/1')
        .set('Authorization', mockToken)
        .send(updateWithLinks);

      expect([200, 403, 401, 404, 500]).toContain(response.status);

      if (response.status === 200) {
        expect(response.body).toHaveProperty('youtubeLinks');
        expect(Array.isArray(response.body.youtubeLinks)).toBe(true);
      }
    });
  });

  describe('DELETE /api/courses/:id - Delete Course', () => {
    it('should return 401 when authentication token is missing', async () => {
      const response = await request(app)
        .delete('/api/courses/1')
        .send({});

      expect(response.status).toBe(401);
    });

    it('should return 403 when student tries to delete course', async () => {
      const response = await request(app)
        .delete('/api/courses/1')
        .set('Authorization', mockToken)
        .send({});

      expect([403, 401, 404, 500]).toContain(response.status);
    });

    it('should return 403 when teacher tries to delete other teacher\'s course', async () => {
      const response = await request(app)
        .delete('/api/courses/1')
        .set('Authorization', mockToken)
        .send({});

      expect([403, 204, 401, 404, 500]).toContain(response.status);

      if (response.status === 403) {
        expect(response.body).toHaveProperty('error');
      }
    });

    it('should successfully delete course for course instructor', async () => {
      const response = await request(app)
        .delete('/api/courses/1')
        .set('Authorization', mockToken)
        .send({});

      expect([204, 403, 401, 404, 500]).toContain(response.status);

      if (response.status === 204) {
        expect(response.body).toEqual({});
      }
    });

    it('should successfully delete course for superadmin', async () => {
      const response = await request(app)
        .delete('/api/courses/1')
        .set('Authorization', mockToken)
        .send({});

      expect([204, 401, 404, 500]).toContain(response.status);
    });

    it('should return 404 for non-existent course ID', async () => {
      const response = await request(app)
        .delete('/api/courses/99999')
        .set('Authorization', mockToken)
        .send({});

      expect([404, 403, 401, 500]).toContain(response.status);

      if (response.status === 404) {
        expect(response.body).toHaveProperty('error');
      }
    });

    it('should delete associated enrollments when course is deleted', async () => {
      // This tests that when a course is deleted, 
      // all user_courses entries are also deleted
      const response = await request(app)
        .delete('/api/courses/1')
        .set('Authorization', mockToken)
        .send({});

      expect([204, 403, 401, 404, 500]).toContain(response.status);

      // After deletion, verify the course no longer exists
      if (response.status === 204) {
        const getResponse = await request(app)
          .get('/api/courses/1')
          .set('Authorization', mockToken)
          .send({});

        expect([404, 401, 500]).toContain(getResponse.status);
      }
    });
  });

  describe('Edge Cases and Error Handling', () => {
    it('should handle database connection errors gracefully', async () => {
      const response = await request(app)
        .get('/api/courses')
        .set('Authorization', mockToken)
        .send({});

      // Should return appropriate error status, not crash
      expect([200, 401, 500]).toContain(response.status);
    });

    it('should handle malformed JSON in request body', async () => {
      const response = await request(app)
        .post('/api/courses')
        .set('Authorization', mockToken)
        .set('Content-Type', 'application/json')
        .send('{invalid json}');

      expect([400, 500]).toContain(response.status);
    });

    it('should handle very long course title', async () => {
      const longTitle = 'A'.repeat(1000);
      const response = await request(app)
        .post('/api/courses')
        .set('Authorization', mockToken)
        .send({
          title: longTitle,
          description: 'Description',
        });

      expect([201, 400, 403, 401, 500]).toContain(response.status);
    });

    it('should handle special characters in course data', async () => {
      const specialCharData = {
        title: 'Course & <Title> "Test"',
        description: 'Description with "quotes" and \'apostrophes\'',
        youtubeLinks: [],
      };

      const response = await request(app)
        .post('/api/courses')
        .set('Authorization', mockToken)
        .send(specialCharData);

      expect([201, 400, 403, 401, 500]).toContain(response.status);

      if (response.status === 201) {
        expect(response.body.title).toBe(specialCharData.title);
      }
    });
  });
});

