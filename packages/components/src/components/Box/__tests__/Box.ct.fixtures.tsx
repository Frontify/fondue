/* (c) Copyright Frontify Ltd., all rights reserved. */

import { Box } from '../Box';

const BOX_TEXT = 'sample box';

export const MorePrecisePaddingMargin = () => (
    <Box p="20px" px="40px" py="60px" m="80px" mx="100px" my="120px" data-test-id="box-root">
        {BOX_TEXT}
    </Box>
);

export const NormalPaddingMargin = () => (
    <Box p="20px" m="80px" data-test-id="box-root">
        {BOX_TEXT}
    </Box>
);

export const SizeTokens = () => (
    <Box
        p={6}
        m={20}
        minWidth={120}
        width={256}
        minHeight={18}
        height={20}
        bottom={16}
        top={15}
        right={14}
        left={13}
        data-test-id="box-root"
    >
        {BOX_TEXT}
    </Box>
);

export const NotInheritParentProps = () => (
    <Box p="20px" m="50px" data-test-id="box-root">
        <Box data-test-id="flex-child">{BOX_TEXT}</Box>
    </Box>
);

export const ResponsiveComponent = () => (
    <Box p={{ base: '20px', md: '40px', lg: 15 }} m={{ base: '80px', md: '100px', lg: 30 }} data-test-id="box-root">
        {BOX_TEXT}
    </Box>
);

export const LangOnTheRootElement = () => (
    <Box data-test-id="box-root" lang="fr-CH">
        {BOX_TEXT}
    </Box>
);
