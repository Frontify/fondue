/* (c) Copyright Frontify Ltd., all rights reserved. */

import { toKebabCase } from '../../transforms';
import { type ComponentFileBuilderResponse } from '../../types';

export const Setup = (componentName: string): ComponentFileBuilderResponse => ({
    content: `/* (c) Copyright Frontify Ltd., all rights reserved. */

import { ${componentName} } from '../${componentName}';

export const Default = () => (
    <${componentName} data-test-id="test-${toKebabCase(componentName)}">sample ${toKebabCase(componentName)}</${componentName}>
);
`,
    extension: '.ct.fixtures.tsx',
    subdirectory: '__tests__',
});
