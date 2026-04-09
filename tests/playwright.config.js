import {defineConfig} from '@playwright/test';

export default defineConfig({
    testDir: './tests/e2e',
    testMatch: '**/*.e2e.test.js',
    timeout: 30000,
    retries: 1,
    webServer: {
        command: 'python3 -m http.server 5500 --bind 127.0.0.1',
        cwd: '..',
        url: 'http://127.0.0.1:5500',
        reuseExistingServer: !process.env.CI,
    },
    use: {
        baseURL: 'http://127.0.0.1:5500',
        headless: true,
        screenshot: 'only-on-failure',
    },
    projects: [
        {name: 'chromium', use: {browserName: 'chromium'}},
    ],
});
