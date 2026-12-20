const { defineConfig } = require('@playwright/test');
module.exports = defineConfig({
  testDir: './browser',
  outputDir: './test-results/journeys',
  workers: 1,
  use: { baseURL: process.env.BASE_URL || 'http://127.0.0.1:8080', channel: process.env.CHANNEL },
});
