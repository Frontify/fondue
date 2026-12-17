/* (c) Copyright Frontify Ltd., all rights reserved. */

import { Flex } from '../Flex';

const FLEX_TEXT = 'sample flex';

export const Default = () => <Flex data-test-id="flex-root">{FLEX_TEXT}</Flex>;

export const NotInheritParentProps = () => (
    <Flex p="20px" gap="50px" data-test-id="flex-root">
        <Flex data-test-id="flex-child">{FLEX_TEXT}</Flex>
    </Flex>
);

export const SizeTokens = () => (
    <Flex
        p={8}
        my={10}
        gap={16}
        minWidth={120}
        width={256}
        minHeight={18}
        height={20}
        bottom={16}
        top={15}
        right={14}
        left={13}
        data-test-id="flex-root"
    >
        {FLEX_TEXT}
    </Flex>
);

export const ResponsiveComponent = () => (
    <Flex
        direction={{ base: 'row', md: 'column' }}
        gap={{ base: '80px', md: 30 }}
        p={{ base: '10px', md: 25 }}
        data-test-id="flex-root"
    >
        {FLEX_TEXT}
    </Flex>
);

export const LangOnTheRootElement = () => (
    <Flex data-test-id="flex-root" lang="fr-CH">
        {FLEX_TEXT}
    </Flex>
);
