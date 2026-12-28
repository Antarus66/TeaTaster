const { defineConfig } = require('@playwright/test');

const baseURL = process.env.BASE_URL || 'http://127.0.0.1:8080';
const secondGateway = process.env.TEA_SECOND_GATEWAY;
const accountAndTasting = '**/browser/{account,tasting}/**/*.spec.js';

// One worker per disposable database. Keep project names empty for the
// existing journey identities. The complementary filters include new suites.
if (secondGateway && (!process.env.BASE_URL || secondGateway === baseURL)) {
  throw Error('Parallel journeys require two distinct gateways');
}

module.exports = defineConfig({
  testDir: './browser',
  outputDir: './test-results/journeys',
  workers: secondGateway ? 2 : 1,
  use: { baseURL, channel: process.env.CHANNEL },
  projects: secondGateway
    ? [
        { workers: 1, testMatch: accountAndTasting },
        { workers: 1, testIgnore: accountAndTasting, use: { baseURL: secondGateway } },
      ]
    : undefined,
});
