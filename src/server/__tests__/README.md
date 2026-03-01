# API Test Suite

This directory contains comprehensive test cases for the Seer Bharat LMS API endpoints.

## Test Files

- **authRoutes.test.js** - Tests for authentication endpoints (login, register, logout)
- **courseRoutes.test.js** - Tests for course management endpoints (CRUD operations)
- **userRoutes.test.js** - Tests for user management endpoints

## Running Tests

### Install Dependencies

Make sure all test dependencies are installed:

```bash
npm install
```

### Run All Tests

```bash
npm test
```

### Run Tests in Watch Mode

```bash
npm run test:watch
```

### Run Tests with Coverage

```bash
npm run test:coverage
```

## Test Coverage

The test suite covers:

### Authentication Routes (`/api/auth`)
- ✅ POST `/api/auth/login` - Login or register endpoint
  - Missing credentials validation
  - Invalid credentials handling
  - Successful login flow
  - User registration for new users
  - Role assignment verification

- ✅ POST `/api/auth/register` - Register new user
  - Required field validation
  - Email format validation
  - Password validation
  - Successful registration flow

- ✅ POST `/api/auth/logout` - Logout user
  - Token validation
  - Successful logout flow

### Course Routes (`/api/courses`)
- ✅ GET `/api/courses` - Get all courses
  - Authentication required
  - Role-based access (superadmin, teacher, student)
  - Empty courses list handling

- ✅ GET `/api/courses/:id` - Get course by ID
  - Authentication required
  - Valid course ID handling
  - Non-existent course ID (404)
  - Invalid ID format handling

- ✅ POST `/api/courses` - Create course
  - Authentication and authorization (teacher/superadmin only)
  - Required fields validation
  - YouTube links handling
  - Instructor assignment

- ✅ PUT `/api/courses/:id` - Update course
  - Authentication and authorization
  - Course ownership verification
  - Update validation
  - Non-existent course handling

- ✅ DELETE `/api/courses/:id` - Delete course
  - Authentication and authorization
  - Course ownership verification
  - Enrollment cleanup verification
  - Non-existent course handling

### User Routes (`/api/users`)
- ✅ GET `/api/users` - Get all users
  - Authentication required
  - User list retrieval
  - Empty list handling

- ✅ GET `/api/users/:user_id` - Get user by ID
  - Authentication required
  - Valid user ID handling
  - Non-existent user ID (404)
  - Various ID formats (UUID, special characters)

## Test Structure

Each test file follows this structure:

1. **Setup** - Express app configuration and route mounting
2. **Authentication Tests** - Verify authentication middleware
3. **Success Cases** - Test successful operations
4. **Error Cases** - Test error handling and validation
5. **Edge Cases** - Test boundary conditions and special scenarios

## Mocking

The tests are designed to work with the actual API routes but may require:
- Mock Supabase client configuration
- Test database or environment variables
- Mock authentication tokens for protected routes

## Environment Variables

For tests to run properly, ensure you have:

- `.env` file with Supabase credentials (for integration tests)
- Test database configuration (if using integration tests)

## Notes

- Tests use Supertest for HTTP assertions
- Jest is used as the test runner
- Tests are designed to be run against a test database or mocked services
- Some tests may need adjustment based on your actual Supabase setup

## Continuous Integration

These tests can be integrated into CI/CD pipelines:

```yaml
# Example GitHub Actions workflow
- name: Run API tests
  run: npm test
```

