/* (c) Copyright Frontify Ltd., all rights reserved. */

import { expect, test } from '@playwright/test';

const HEADING_TEXT = 'sample heading';

test('should render without error', async ({ mount }) => {
    const component = await mount('Heading/Default');
    await expect(component).toBeVisible();
    await expect(component).toContainText(HEADING_TEXT);
});
