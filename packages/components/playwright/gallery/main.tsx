/* (c) Copyright Frontify Ltd., all rights reserved. */

import { type ComponentType } from 'react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import '@frontify/fondue-tokens/styles';

import '../../src/styles.scss';
import { ThemeProvider } from '../../src/components/ThemeProvider/ThemeProvider';

const fixtureFiles = import.meta.glob<Record<string, ComponentType>>('../../src/**/*.ct.fixtures.tsx');
const root = createRoot(document.querySelector('#gallery')!);

// Playwright's `mount('Button/Primary', props)` calls `window.mount`, which renders the `Primary` export of `Button.ct.fixtures.tsx`.
// See https://playwright.dev/docs/test-components
Object.assign(window, {
    mount: async ({ story, props }: { story: string; props?: object }) => {
        const [fileName, exportName = ''] = story.split('/');
        const file = Object.keys(fixtureFiles).find((path) => path.endsWith(`/${fileName}.ct.fixtures.tsx`));
        const Fixture = file && (await fixtureFiles[file]?.())?.[exportName];
        if (!Fixture) {
            throw new Error(`Unknown fixture: ${story}`);
        }
        // `flushSync` makes a render error fail the test.
        flushSync(() =>
            root.render(
                <ThemeProvider theme="light" asChild>
                    <div id="root">
                        <Fixture {...props} />
                    </div>
                </ThemeProvider>,
            ),
        );
    },
    unmount: async () => root.unmount(),
});
