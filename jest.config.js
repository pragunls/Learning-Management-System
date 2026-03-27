/**
 * Jest Configuration for API Tests
 */

export default {
  testEnvironment: 'node',
  transform: {},
  moduleNameMapper: {
    '^(\\.{1,2}/.*)\\.js$': '$1',
  },
  testMatch: [
    '**/__tests__/**/*.test.js',
    '**/?(*.)+(spec|test).js'
  ],
  collectCoverageFrom: [
    'src/server/**/*.js',
    '!src/server/**/*.test.js',
    '!src/server/config/**',
    '!src/server/server.js',
  ],
  coverageDirectory: 'coverage',
  verbose: true,
  testTimeout: 10000,
  // Setup files
  setupFilesAfterEnv: [],
  // Ignore patterns
  testPathIgnorePatterns: [
    '/node_modules/',
    '/dist/',
  ],
  // Module file extensions
  moduleFileExtensions: ['js', 'json'],
  // Reporters for test output (can be configured via CLI)
  // Default reporter outputs to console
  reporters: ['default'],
};

