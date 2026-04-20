module.exports = {
  testEnvironment: 'jsdom',
  setupFilesAfterEnv: ['./src/tests/setup.js'],
  testMatch: ['**/*.test.{js,jsx}'],
  transform: {
    '^.+\\.(js|jsx)$': ['babel-jest', { configFile: './babel.config.cjs' }],
  },
  transformIgnorePatterns: [
    'node_modules/(?!(react-router|vite)/)',
  ],
}