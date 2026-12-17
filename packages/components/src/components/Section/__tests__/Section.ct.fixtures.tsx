/* (c) Copyright Frontify Ltd., all rights reserved. */

import { Section } from '../Section';

const SECTION_TEXT = 'sample section';

export const Default = () => (
    <Section p="100px" m="40px" maxWidth="1000px" data-test-id="section-root">
        {SECTION_TEXT}
    </Section>
);

export const NotInheritParentProps = () => (
    <Section p="20px" m="50px" data-test-id="section-root">
        <Section data-test-id="flex-child">{SECTION_TEXT}</Section>
    </Section>
);

export const SizeTokens = () => (
    <Section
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
        data-test-id="section-root"
    >
        {SECTION_TEXT}
    </Section>
);

export const LangOnTheRootElement = () => (
    <Section data-test-id="section-root" lang="fr-CH">
        {SECTION_TEXT}
    </Section>
);
