/* (c) Copyright Frontify Ltd., all rights reserved. */

import { Heading } from '../Heading';

const HEADING_TEST_ID = 'test-heading';
const HEADING_TEXT = 'sample heading';

export const Default = () => <Heading data-test-id={HEADING_TEST_ID}>{HEADING_TEXT}</Heading>;
