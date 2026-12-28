/* (c) Copyright Frontify Ltd., all rights reserved. */

import { describe, expect, it } from 'vitest';

import { buildPluginRegistry } from '#/core';

import { textStyleContent, textStylePlugin } from './TextStyle';

describe('the text style plugin looks', () => {
    it('sets a custom property for each field of a look the host sets', () => {
        const plugin = textStylePlugin({ look: { heading1: { fontSize: 'var(--f-h1)' } } });

        expect(plugin.content?.contentProperties).toEqual({ '--rte-heading1-font-size': 'var(--f-h1)' });
    });

    it('names the properties of every look it is given', () => {
        const plugin = textStylePlugin({
            look: { heading1: { color: 'red' }, imageCaption: { color: 'blue' } },
        });

        expect(plugin.content?.contentProperties).toEqual({
            '--rte-heading1-color': 'red',
            '--rte-image-caption-color': 'blue',
        });
    });

    it('shares the default content when there are no looks', () => {
        expect(textStylePlugin().content).toBe(textStyleContent());
    });

    it('sets a custom property for the body and quote looks', () => {
        const plugin = textStylePlugin({
            look: {
                body: { fontSize: 'var(--f-body)' },
                quote: { color: 'blue' },
            },
        });

        expect(plugin.content?.contentProperties).toEqual({
            '--rte-body-font-size': 'var(--f-body)',
            '--rte-quote-color': 'blue',
        });
    });

    it('sets a custom property for the bar and the space at the start of a quote', () => {
        const plugin = textStylePlugin({ look: { quote: { borderInlineStartWidth: '0', paddingInlineStart: '0' } } });

        expect(plugin.content?.contentProperties).toEqual({
            '--rte-quote-border-inline-start-width': '0',
            '--rte-quote-padding-inline-start': '0',
        });
    });

    it('carries the body look of a plugin that offers no styles, and adds nothing else', () => {
        const plugin = textStylePlugin({ styles: [], look: { body: { fontSize: '16px' } } });

        expect(plugin.content?.contentProperties).toEqual({ '--rte-body-font-size': '16px' });
        expect(plugin.content?.blocks?.textStyle?.parse).toEqual([]);
        expect(plugin.toolbar).toEqual([]);
        expect(plugin.commands).toEqual([]);
        expect(plugin.hotkeys).toEqual({});
        expect(plugin.inputRules).toEqual([]);
    });

    it('refuses a value that could break out of its declaration', () => {
        expect(() => textStylePlugin({ look: { heading1: { color: 'red; display: none' } } })).toThrow(
            /"color".*"heading1"/,
        );
    });

    it('keeps the shared block when only looks differ, so it registers next to the default content', () => {
        const plugin = textStylePlugin({ look: { heading1: { color: 'red' } } });

        expect(plugin.content?.blocks?.textStyle).toBe(textStyleContent().blocks?.textStyle);
        expect(() => buildPluginRegistry([textStyleContent(), plugin])).not.toThrow();
    });
});

describe('the inheritText option', () => {
    const CONTENT_CLASS = 'rte-textStyle__content';
    const INHERITING_CLASSES = `${CONTENT_CLASS} rte-textStyle__inheritsText`;

    it('adds a class to the content of the plugin and of the content', () => {
        expect(textStylePlugin({ inheritText: true }).content?.contentClassName).toBe(INHERITING_CLASSES);
        expect(textStyleContent({ inheritText: true }).contentClassName).toBe(INHERITING_CLASSES);
    });

    it('adds the class to a plugin that offers no styles', () => {
        const plugin = textStylePlugin({ styles: [], inheritText: true });

        expect(plugin.content?.contentClassName).toBe(INHERITING_CLASSES);
    });

    it('leaves the content class as it is without the option', () => {
        expect(textStylePlugin().content?.contentClassName).toBe(CONTENT_CLASS);
        expect(textStyleContent({ inheritText: false }).contentClassName).toBe(CONTENT_CLASS);
    });

    it('keeps the properties of the looks beside the class', () => {
        const content = textStyleContent({ look: { body: { color: 'red' } }, inheritText: true });

        expect(content.contentClassName).toBe(INHERITING_CLASSES);
        expect(content.contentProperties).toEqual({ '--rte-body-color': 'red' });
    });
});

describe('the text style hotkeys', () => {
    it('name each style in English words for the keyboard reference', () => {
        const labels = Object.values(textStylePlugin().hotkeys ?? {}).map(({ label }) => label);

        expect(labels).toEqual(['Paragraph', 'Heading 1', 'Heading 2', 'Heading 3', 'Heading 4']);
    });
});

describe('the text style content', () => {
    it('hands out one shared content when given no looks', () => {
        expect(textStyleContent()).toBe(textStyleContent({}));
    });

    it('carries the same looks as the plugin given the same looks', () => {
        const look = { body: { fontSize: '16px' }, quote: { color: 'blue' } };

        expect(textStyleContent({ look })).toEqual(textStylePlugin({ look }).content);
    });

    it('refuses a value that could break out of its declaration', () => {
        expect(() => textStyleContent({ look: { quote: { color: 'red; display: none' } } })).toThrow(
            /"color".*"quote"/,
        );
    });

    it('refuses a bar width that could break out of its declaration', () => {
        expect(() => textStyleContent({ look: { quote: { borderInlineStartWidth: '1px; display: none' } } })).toThrow(
            /"borderInlineStartWidth".*"quote"/,
        );
    });
});
