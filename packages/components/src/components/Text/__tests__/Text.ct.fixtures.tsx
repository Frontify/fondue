/* (c) Copyright Frontify Ltd., all rights reserved. */

import { Text } from '../Text';

const TEXT_TEST_ID = 'test-text';
const SAMPLE_TEXT = 'The fox jumps over the lazy dog';

export const Default = () => <Text data-test-id={TEXT_TEST_ID}>{SAMPLE_TEXT}</Text>;

export const TextAsSpecifiedElement = () => (
    <Text as="p" data-test-id={TEXT_TEST_ID}>
        {SAMPLE_TEXT}
    </Text>
);
