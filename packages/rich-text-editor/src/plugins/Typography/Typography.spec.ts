/* (c) Copyright Frontify Ltd., all rights reserved. */

// @vitest-environment happy-dom

import { type EditorView } from 'prosemirror-view';
import { afterEach, describe, expect, it } from 'vitest';

import { buildPluginRegistry, type RteBlockNode } from '#/core';
import { destroyEditors, editorWith, paragraph, text } from '#/editor/engines/prosemirror/testing/testEditor';

import { typographyPlugin } from './Typography';

const dashesOnly = [typographyPlugin({ groups: ['dashes'] })];

const typed = (value: string): RteBlockNode[] | null => {
    const editor = editorWith(dashesOnly, [paragraph()]);
    editor.type(value);
    return editor.stored();
};

const press = (view: EditorView, key: string): boolean =>
    view.someProp('handleKeyDown', (handle) => handle(view, new KeyboardEvent('keydown', { key }))) === true;

afterEach(destroyEditors);

describe('typographyPlugin', () => {
    it('adds typing rules and nothing else: no document types, no toolbar', () => {
        const registry = buildPluginRegistry([typographyPlugin()]);

        expect(registry.inputRules.length).toBeGreaterThan(0);
        expect(registry.inputRules.every((rule) => rule.kind === 'text')).toBe(true);
        expect([...registry.marks.keys(), ...registry.inlines.keys()]).toEqual([]);
        expect(registry.toolbarItems).toEqual([]);
    });

    it('declares each shortcut once', () => {
        const matches = (typographyPlugin().inputRules ?? []).map((rule) =>
            'kind' in rule && rule.kind === 'text' ? String(rule.match) : 'kind' in rule ? rule.kind : 'delimiter',
        );

        expect(new Set(matches).size).toBe(matches.length);
    });

    it('orders the rules the same whatever order the groups are listed in', () => {
        expect(typographyPlugin({ groups: ['numeric', 'symbols', 'quotes'] }).inputRules).toEqual(
            typographyPlugin({ groups: ['quotes', 'symbols', 'numeric'] }).inputRules,
        );
    });

    it('declares fewer rules for fewer groups, and none for no group', () => {
        const count = (groups: Parameters<typeof typographyPlugin>[0]) =>
            (typographyPlugin(groups).inputRules ?? []).length;

        expect(count({ groups: ['dashes'] })).toBe(2);
        expect(count({ groups: ['dashes', 'ellipsis'] })).toBe(3);
        expect(count({ groups: [] })).toBe(0);
        expect(count({ groups: ['dashes'] })).toBeLessThan(count({}));
    });
});

describe('the dashes group', () => {
    it('types an en dash with two hyphens', () => {
        expect(typed('a -- b')).toEqual([paragraph(text('a – b'))]);
    });

    it('types an em dash with three hyphens', () => {
        expect(typed('a --- b')).toEqual([paragraph(text('a — b'))]);
    });

    it('types an em dash with three hyphens before punctuation', () => {
        expect(typed('a ---,')).toEqual([paragraph(text('a —,'))]);
    });

    it('leaves hyphens after `<!` or another hyphen, or before a letter, as typed', () => {
        expect(typed('<!-- a')).toEqual([paragraph(text('<!-- a'))]);
        expect(typed('a ---- b')).toEqual([paragraph(text('a ---- b'))]);
        expect(typed('---flag')).toEqual([paragraph(text('---flag'))]);
    });

    it('takes an em dash back on Backspace, leaving what was typed', () => {
        const editor = editorWith(dashesOnly, [paragraph()]);
        editor.type('a --- ');

        expect(press(editor.view, 'Backspace')).toBe(true);

        expect(editor.stored()).toEqual([paragraph(text('a --- '))]);
    });
});
