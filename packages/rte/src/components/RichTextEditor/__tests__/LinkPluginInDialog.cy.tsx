/* (c) Copyright Frontify Ltd., all rights reserved. */

import { Dialog } from '@frontify/fondue-components';
import { floatingLinkActions } from '@udecode/plate-link';
import { type ReactElement } from 'react';

import { Position } from '../components/EditorPositioningWrapper/types';
import { RichTextEditor } from '../RichTextEditor';

import { BUTTON, CHECKBOX_INPUT_ID, FLOATING_LINK_INSERT } from './fixtures/selectors';

const LINK_TOOLBAR_BUTTON = '[data-plugin-id=a]';
const DIALOG = '[role=dialog]';
const link = 'https://frontify.com';

const RichTextInModalDialog = (): ReactElement => (
    <Dialog.Root modal open>
        <Dialog.Content>
            <Dialog.Body>
                <RichTextEditor position={Position.TOP} />
            </Dialog.Body>
        </Dialog.Content>
    </Dialog.Root>
);

const openLinkForm = () => {
    cy.get('[contenteditable=true]').click().type('hello{selectall}');
    // The select-all is not applied to the editor selection without a short wait
    cy.wait(100);
    cy.get(LINK_TOOLBAR_BUTTON).click();
    cy.get(FLOATING_LINK_INSERT).should('be.visible');
};

describe('Link Plugin inside a modal dialog', () => {
    beforeEach(() => {
        cy.mount(<RichTextInModalDialog />);
    });

    afterEach(() => {
        // The open state of the link form lives in a store that outlasts the mounted editor
        floatingLinkActions.hide();
    });

    it('should accept pointer events on the link form', () => {
        openLinkForm();
        cy.get(FLOATING_LINK_INSERT).should('have.css', 'pointer-events', 'auto');
        cy.get('[type=text]').eq(0).realClick();
        cy.get('[type=text]').eq(0).should('be.focused');
    });

    it('should type into the form fields', () => {
        openLinkForm();
        cy.get('[type=text]').eq(1).realClick().realType(link);
        cy.get('[type=text]').eq(1).should('have.value', link);
        cy.get('[type=text]').eq(0).realClick().realType(' world');
        cy.get('[type=text]').eq(0).should('have.value', 'hello world');
        cy.get('[type=text]').eq(0).should('be.focused');
        cy.get(DIALOG).should('exist');
    });

    it('should save the link and keep the dialog open', () => {
        openLinkForm();
        cy.get('[type=text]').eq(1).realClick().realType(link);
        cy.get(CHECKBOX_INPUT_ID).realClick();
        cy.get(BUTTON).eq(1).realClick();
        cy.get('[contenteditable=true] a').should('have.attr', 'href', link);
        cy.get('[contenteditable=true] a').should('have.attr', 'target', '_blank');
        cy.get(DIALOG).should('exist');
    });

    it('should cancel the form and keep the dialog open', () => {
        openLinkForm();
        cy.get(BUTTON).eq(0).click();
        cy.get(DIALOG).should('exist');
    });
});
