/* (c) Copyright Frontify Ltd., all rights reserved. */

import * as componentVisualTests from './__tests__/component.ct';
import * as componentVisualTestFixtures from './__tests__/component.ct.fixtures';
import * as componentFunctionalTests from './__tests__/component.spec';
import * as component from './component';
import * as componentMetadata from './component.metadata';
import * as componentStories from './component.stories';
import * as componentStyles from './styles/componentStyles';

export default [
    component.Setup,
    componentStories.Setup,
    componentFunctionalTests.Setup,
    componentVisualTests.Setup,
    componentVisualTestFixtures.Setup,
    componentStyles.Setup,
    componentMetadata.Setup,
];
