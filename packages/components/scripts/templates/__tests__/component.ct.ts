/* (c) Copyright Frontify Ltd., all rights reserved. */

import { toKebabCase, toUpperSnakeCase } from '../../transforms';
import { type ComponentFileBuilderResponse } from '../../types';

export const Setup = (componentName: string): ComponentFileBuilderResponse => ({
    content: `/* (c) Copyright Frontify Ltd., all rights reserved. */

import { expect, test } from '@playwright/test';

const ${toUpperSnakeCase(componentName)}_TEXT = 'sample ${toKebabCase(componentName)}';

test('should render without error', async ({ mount }) => {
    const component = await mount('${componentName}/Default');
    await expect(component).toBeVisible();
    await expect(component).toContainText(${toUpperSnakeCase(componentName)}_TEXT);
});
`,
    extension: '.ct.tsx',
    subdirectory: '__tests__',
});
