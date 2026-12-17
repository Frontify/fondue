/* (c) Copyright Frontify Ltd., all rights reserved. */

import { IconIcon } from '@frontify/fondue-icons';

import { Button } from '../Button';

const BUTTON_TEXT = 'Frontify';

export const Default = () => <Button data-test-id="button-root">{BUTTON_TEXT}</Button>;

export const InPositiveMediumAndWithOnlyText = () => (
    <Button variant="positive" size="medium" data-test-id="button-root">
        {BUTTON_TEXT}
    </Button>
);

export const InPositiveMediumAndWithOnlyIcon = () => (
    <Button variant="positive" size="medium" data-test-id="button-root">
        <IconIcon data-test-id="fondue-icon-icon" />
    </Button>
);

export const InPositiveMedium = () => (
    <Button variant="positive" size="medium" rounding="full" data-test-id="button-root">
        <IconIcon data-test-id="fondue-icon-icon" />
    </Button>
);

export const InPositiveMediumWithAnIconAndText = () => (
    <Button variant="positive" size="medium" data-test-id="button-root">
        <IconIcon data-test-id="fondue-icon-icon" />
        {BUTTON_TEXT}
    </Button>
);

export const LangOnTheButtonElement = () => (
    <Button data-test-id="button-root" lang="fr-CH">
        {BUTTON_TEXT}
    </Button>
);
