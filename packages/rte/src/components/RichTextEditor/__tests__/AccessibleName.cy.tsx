/* (c) Copyright Frontify Ltd., all rights reserved. */

import { RichTextEditor } from '../RichTextEditor';

describe('RichTextEditor accessible name', () => {
    it('names the textbox with aria-label', () => {
        cy.mount(<RichTextEditor aria-label="Description" />);

        cy.get('[role="textbox"][aria-label="Description"]').should('have.attr', 'contenteditable', 'true');
    });

    it('references the labelling and describing elements', () => {
        cy.mount(
            <>
                <span id="editor-label">Description</span>
                <span id="editor-hint">Shown below the title</span>
                <RichTextEditor aria-labelledby="editor-label" aria-describedby="editor-hint" />
            </>,
        );

        cy.get('[role="textbox"]')
            .should('have.attr', 'aria-labelledby', 'editor-label')
            .and('have.attr', 'aria-describedby', 'editor-hint');
    });

    it('has no default name', () => {
        cy.mount(<RichTextEditor />);

        cy.get('[role="textbox"]').should('not.have.attr', 'aria-label');
        cy.get('[role="textbox"]').should('not.have.attr', 'aria-labelledby');
    });

    it('exposes a readonly editor named by aria-label as a group', () => {
        cy.mount(<RichTextEditor readonly aria-label="Description" />);

        cy.get('[role="group"][aria-label="Description"]').should('have.attr', 'contenteditable', 'false');
        cy.get('[role="textbox"]').should('not.exist');
    });

    it('exposes a readonly editor named by aria-labelledby as a group', () => {
        cy.mount(
            <>
                <span id="editor-label">Description</span>
                <RichTextEditor readonly aria-labelledby="editor-label" />
            </>,
        );

        cy.get('[role="group"][aria-labelledby="editor-label"]').should('have.attr', 'contenteditable', 'false');
    });

    it('gives an unnamed readonly editor no role', () => {
        cy.mount(<RichTextEditor readonly />);

        cy.get('[contenteditable="false"]').should('not.have.attr', 'role');
    });
});
