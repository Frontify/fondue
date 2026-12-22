/* (c) Copyright Frontify Ltd., all rights reserved. */

import { ELEMENT_LINK } from '@udecode/plate-link';
import { ELEMENT_PARAGRAPH } from '@udecode/plate-paragraph';

import { Position } from '../components/EditorPositioningWrapper';
import {
    BoldPlugin,
    BreakAfterPlugin,
    CheckboxListPlugin,
    EmojiPlugin,
    FontColorPlugin,
    LinkPlugin,
    PluginComposer,
    ResetFormattingPlugin,
    UnorderedListPlugin,
} from '../Plugins';
import { RichTextEditor } from '../RichTextEditor';

import { insertTextAndOpenToolbar } from './fixtures/RichTextEditor';
import { TOOLBAR_BUTTON, TOOLBAR_FLOATING } from './fixtures/selectors';

const TOOLBAR = '[role=toolbar]';
const BOLD_BUTTON = `[data-plugin-id=bold] ${TOOLBAR_BUTTON}`;
const UNORDERED_LIST_BUTTON = `[data-plugin-id=ul] ${TOOLBAR_BUTTON}`;
const EMOJI_BUTTON = `[data-plugin-id=emoji-plugin] ${TOOLBAR_BUTTON}`;
const FONT_COLOR_BUTTON = `[data-plugin-id=font-color-plugin] ${TOOLBAR_BUTTON}`;
const CHECKBOX_LIST_BUTTON = `[data-plugin-id=checkbox-item] ${TOOLBAR_BUTTON}`;
const RESET_FORMATTING_BUTTON = `[data-plugin-id=reset-formatting-plugin] ${TOOLBAR_BUTTON}`;
const TEXT_STYLE_TRIGGER = '[data-test-id=textstyle-dropdown-trigger]';
const COLUMN_BREAK_BUTTON = `[data-plugin-id=break-after-plugin] ${TOOLBAR_BUTTON}`;

const twoParagraphs = JSON.stringify([
    { type: ELEMENT_PARAGRAPH, children: [{ text: 'first' }] },
    { type: ELEMENT_PARAGRAPH, children: [{ text: 'second' }] },
]);

const plainAndBoldParagraphs = JSON.stringify([
    { type: ELEMENT_PARAGRAPH, children: [{ text: 'plain' }] },
    { type: ELEMENT_PARAGRAPH, children: [{ text: 'strong', bold: true }] },
]);

const paragraphWithLink = JSON.stringify([
    {
        type: ELEMENT_PARAGRAPH,
        children: [
            { text: 'before ' },
            { type: ELEMENT_LINK, url: 'https://example.com', children: [{ text: 'link' }] },
            { text: ' after' },
        ],
    },
]);

const paragraph = (text: string) => cy.contains('[contenteditable=true] [data-slate-node=element]', text);

describe('Toolbar accessibility', () => {
    it('names the floating toolbar', () => {
        cy.mount(<RichTextEditor />);
        insertTextAndOpenToolbar();

        cy.get(TOOLBAR_FLOATING).should('be.visible');
        cy.get(TOOLBAR).should('have.attr', 'aria-label', 'Text formatting');
    });

    it('names the top toolbar', () => {
        cy.mount(<RichTextEditor position={Position.TOP} />);

        cy.get(TOOLBAR).should('have.attr', 'aria-label', 'Text formatting');
    });

    it('exposes no radio buttons or radio groups', () => {
        cy.mount(<RichTextEditor />);
        insertTextAndOpenToolbar();

        cy.get(BOLD_BUTTON).should('be.visible');
        cy.get(`${TOOLBAR} [role=radio]`).should('not.exist');
        cy.get(`${TOOLBAR} [role=radiogroup]`).should('not.exist');
    });

    it('exposes the bold state of the selection', () => {
        const plugins = new PluginComposer().setPlugin([new BoldPlugin()]);
        cy.mount(<RichTextEditor position={Position.TOP} plugins={plugins} value={plainAndBoldParagraphs} />);

        paragraph('plain').click();
        cy.get(BOLD_BUTTON).should('have.attr', 'aria-pressed', 'false');

        paragraph('strong').click();
        cy.get(BOLD_BUTTON).should('have.attr', 'aria-pressed', 'true');

        paragraph('plain').click();
        cy.get(BOLD_BUTTON).should('have.attr', 'aria-pressed', 'false');

        cy.get(BOLD_BUTTON).click();
        cy.get(BOLD_BUTTON).should('have.attr', 'aria-pressed', 'true');
    });

    it('exposes the unordered list state of the selection', () => {
        const plugins = new PluginComposer().setPlugin([new UnorderedListPlugin()]);
        cy.mount(<RichTextEditor position={Position.TOP} plugins={plugins} value={twoParagraphs} />);

        paragraph('first').click();
        cy.get(UNORDERED_LIST_BUTTON).should('have.attr', 'aria-pressed', 'false');

        cy.get(UNORDERED_LIST_BUTTON).click();
        cy.get(UNORDERED_LIST_BUTTON).should('have.attr', 'aria-pressed', 'true');

        paragraph('second').click();
        cy.get(UNORDERED_LIST_BUTTON).should('have.attr', 'aria-pressed', 'false');
    });

    it('exposes whether the block has a column break', () => {
        const plugins = new PluginComposer().setPlugin([new BreakAfterPlugin({ columns: 2 })]);
        cy.mount(<RichTextEditor position={Position.TOP} plugins={plugins} value={twoParagraphs} />);

        paragraph('first').click();
        cy.get(COLUMN_BREAK_BUTTON).should('have.attr', 'aria-pressed', 'false');

        cy.get(COLUMN_BREAK_BUTTON).click();
        cy.get(COLUMN_BREAK_BUTTON).should('have.attr', 'aria-pressed', 'true');
    });

    it('exposes the emoji button as a popup trigger, not a toggle', () => {
        const plugins = new PluginComposer().setPlugin([new EmojiPlugin()]);
        cy.mount(<RichTextEditor position={Position.TOP} plugins={plugins} />);

        cy.get(EMOJI_BUTTON)
            .should('have.attr', 'aria-haspopup', 'dialog')
            .and('have.attr', 'aria-expanded', 'false')
            .and('not.have.attr', 'aria-pressed');

        cy.get(EMOJI_BUTTON).click();
        cy.get(EMOJI_BUTTON).should('have.attr', 'aria-expanded', 'true').and('not.have.attr', 'aria-pressed');
    });

    it('exposes the font color button as a popup trigger, not a toggle', () => {
        const plugins = new PluginComposer().setPlugin([new FontColorPlugin()]);
        cy.mount(<RichTextEditor position={Position.TOP} plugins={plugins} />);

        cy.get(FONT_COLOR_BUTTON)
            .should('have.attr', 'aria-haspopup', 'dialog')
            .and('have.attr', 'aria-expanded', 'false')
            .and('not.have.attr', 'aria-pressed');

        cy.get(FONT_COLOR_BUTTON).click();
        cy.get(FONT_COLOR_BUTTON).should('have.attr', 'aria-expanded', 'true').and('not.have.attr', 'aria-pressed');
    });

    it('moves focus between buttons with the arrow keys', () => {
        cy.mount(<RichTextEditor position={Position.TOP} toolbarWidth={800} />);

        cy.get(`${TOOLBAR} ${TOOLBAR_BUTTON}`).first().focus();
        cy.realPress('ArrowRight');

        cy.get(`${TOOLBAR} ${TOOLBAR_BUTTON}`).eq(1).should('have.focus').and('have.attr', 'tabindex', '0');
        cy.get(`${TOOLBAR} ${TOOLBAR_BUTTON}[tabindex="0"]`).should('have.length', 1);
    });

    it('toggles the checkbox list from the keyboard', () => {
        const plugins = new PluginComposer().setPlugin([new CheckboxListPlugin()]);
        cy.mount(<RichTextEditor position={Position.TOP} plugins={plugins} value={twoParagraphs} />);

        paragraph('first').click();
        cy.get(CHECKBOX_LIST_BUTTON).should('have.attr', 'aria-pressed', 'false').focus();
        cy.realPress('Enter');

        cy.get(CHECKBOX_LIST_BUTTON).should('have.attr', 'aria-pressed', 'true');
    });

    it('clears formatting from the keyboard', () => {
        const plugins = new PluginComposer().setPlugin([new BoldPlugin(), new ResetFormattingPlugin()]);
        cy.mount(<RichTextEditor position={Position.TOP} plugins={plugins} value={plainAndBoldParagraphs} />);

        paragraph('strong').dblclick();
        cy.get(BOLD_BUTTON).should('have.attr', 'aria-pressed', 'true');
        cy.get(RESET_FORMATTING_BUTTON).focus();
        cy.realPress('Enter');

        cy.get(BOLD_BUTTON).should('have.attr', 'aria-pressed', 'false');
    });

    it('reaches the text style dropdown with the arrow keys', () => {
        cy.mount(<RichTextEditor position={Position.TOP} toolbarWidth={800} />);

        cy.get(`${TOOLBAR} ${TOOLBAR_BUTTON}`).first().focus();
        cy.realPress('ArrowLeft');

        cy.get(TEXT_STYLE_TRIGGER).should('have.focus').and('have.attr', 'tabindex', '0');
        cy.realPress('ArrowRight');
        cy.get(`${TOOLBAR} ${TOOLBAR_BUTTON}`).first().should('have.focus');
    });

    it('tabs from the editor into the toolbar past links in the content', () => {
        const plugins = new PluginComposer().setPlugin([new BoldPlugin(), new LinkPlugin()]);
        cy.mount(<RichTextEditor position={Position.TOP} plugins={plugins} value={paragraphWithLink} />);

        paragraph('before').click();
        cy.realPress('Tab');

        cy.focused().closest(TOOLBAR).should('exist');
        cy.get(`${TOOLBAR} [tabindex="0"]`).should('have.length', 1);
    });
});
