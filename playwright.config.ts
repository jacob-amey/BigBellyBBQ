import { defineConfig } from '@playwright/test';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
export default defineConfig({
  testDir: 'tests/e2e', workers: 1, timeout: 45000,
  outputDir: 'test-results', reporter: 'list',
  use: {
    baseURL: 'http://127.0.0.1:8085',
    launchOptions: process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {},
  },
  webServer: {
    command: 'php -d sendmail_path=/usr/bin/false -S 127.0.0.1:8085 -t dist',
    url: 'http://127.0.0.1:8085', reuseExistingServer: false,
    env: {
      BBQ_CONFIG_FILE: process.env.BBQ_TEST_CONFIG || join(tmpdir(), 'bbq-unconfigured-test.php'),
      BBQ_RATE_DIR: join(tmpdir(), `bbq-browser-rates-${Date.now()}`),
    },
    stderr: 'ignore',
  },
});
