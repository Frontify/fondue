/* (c) Copyright Frontify Ltd., all rights reserved. */

import { defineConfig, devices } from '@playwright/test';

const GALLERY_URL = 'http://localhost:3100/playwright/gallery/index.html';

// https://playwright.dev/docs/test-configuration
export default defineConfig({
    testDir: './src',
    timeout: 10_000,
    fullyParallel: true,
    snapshotPathTemplate: './src/{testFileDir}/__snapshots__/{testFileName}/{arg}-{projectName}{ext}',
    forbidOnly: !!process.env.CI,
    retries: process.env.CI ? 2 : 0,
    workers: process.env.CI ? '50%' : undefined,
    reporter: 'html',
    testMatch: '**/*.ct.{ts,tsx}',
    use: {
        trace: 'on-first-retry',
        // The `mount` fixture opens this page and renders the fixture in it.
        baseURL: GALLERY_URL,
        serviceWorkers: 'block',
        reuseContext: true,
        testIdAttribute: 'data-test-id',
    },
    webServer: {
        command: 'pnpm exec vite --config playwright/vite.config.ts',
        url: GALLERY_URL,
        reuseExistingServer: !process.env.CI,
    },
    expect: {
        toHaveScreenshot: {
            maxDiffPixelRatio: 0.02, // Allow up to 2% of pixels to be different
        },
    },
    projects: [
        { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
        { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
        { name: 'webkit', use: { ...devices['Desktop Safari'] } },
    ],
});
