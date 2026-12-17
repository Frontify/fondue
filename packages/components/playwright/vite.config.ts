/* (c) Copyright Frontify Ltd., all rights reserved. */

import { resolve } from 'node:path';

import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import tsConfigPaths from 'vite-tsconfig-paths';

// Serves the gallery page that the component tests mount their fixtures in.
export default defineConfig({
    root: resolve(import.meta.dirname, '..'),
    plugins: [react(), tsConfigPaths()],
    optimizeDeps: {
        // Finding a dependency late would reload the page in the middle of a test.
        entries: ['playwright/gallery/index.html', 'src/**/*.ct.fixtures.tsx'],
        // A linked package is not bundled by default, and the icons are one module each.
        include: ['@frontify/fondue-icons'],
    },
    server: {
        port: 3100,
        strictPort: true,
    },
});
