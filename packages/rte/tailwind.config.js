/* (c) Copyright Frontify Ltd., all rights reserved. */

import frontifyTailwindConfig from '@frontify/fondue-tokens/tailwind';

import legacyTailwindPreset from './legacyTailwindPreset';

export default {
    presets: [frontifyTailwindConfig, legacyTailwindPreset],
    darkMode: '',
    content: [
        './src/**/*.{js,ts,tsx}',
        '!./src/components/RichTextEditor/serializer/markdown/__tests__/fixtures/mentions.ts',
    ],
    prefix: 'tw-',
};
