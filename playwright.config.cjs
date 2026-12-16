const { defineConfig } = require('@playwright/test');
module.exports = defineConfig({
  testDir: 'tests',
  timeout: 90000,
  workers: 4,
  reporter: [['list'], ['json', { outputFile: 'test-output/playwright-results.json' }]],
  use: { baseURL: 'http://localhost:4173', browserName: 'chromium' },
  webServer: { command: 'npx http-server public -p 4173 -c-1 --silent', url: 'http://localhost:4173/index.html', reuseExistingServer: true, timeout: 30000 },
});
