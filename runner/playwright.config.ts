import { defineConfig } from '@playwright/test';

// Wird vom Cockpit gestartet. Von Hand: siehe README, Abschnitt "Tests ohne Cockpit".
const runDir = process.env.QA_RUN_DIR ?? './lauf';

export default defineConfig({
  testDir: process.env.QA_TEST_DIR ?? '.',
  outputDir: `${runDir}/test-results`,
  workers: 1, // Fremde Server nicht belasten
  retries: Number(process.env.QA_RETRIES ?? 1), // Nur harmlose Tests. Riskante setzen den Wert selbst auf 0.
  timeout: 60_000,
  expect: { timeout: 8_000 },
  forbidOnly: true,
  reporter: [['line'], ['allure-playwright', { resultsDir: `${runDir}/allure-results`, detail: false }]],
  use: {
    baseURL: process.env.QA_BASE_URL,
    headless: process.env.QA_HEADED !== '1',
    launchOptions: { slowMo: process.env.QA_HEADED === '1' ? 400 : 0 },
    actionTimeout: 8_000,
    navigationTimeout: 30_000,
    trace: 'retain-on-failure',
  },
});
