/** @type {import("jest").Config} */
process.env.TZ = "UTC";
module.exports = {
  testEnvironment: "jsdom",
  setupFilesAfterEnv: ["<rootDir>/src/test/setup.js"],
  moduleNameMapper: { "^axios$": "axios/dist/node/axios.cjs" },
  testMatch: ["<rootDir>/src/**/*.test.{js,jsx}"],
  resetMocks: true,
  collectCoverageFrom: [
    "src/**/*.{js,jsx}",
    "!src/main.jsx",
    "!src/test/**",
    "!src/**/*.test.{js,jsx}",
  ],
  coverageReporters: ["text", "lcov"],
};
