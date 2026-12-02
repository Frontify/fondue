/* (c) Copyright Frontify Ltd., all rights reserved. */

import { type ReactNode, useCallback } from 'react';

/**
 * Class on every element the views add around the content without meaning a
 * box: engine.scss resets it, so a host's element rules (`span { line-height:
 * 2 }`) cannot reach in, and keeps it out of layout.
 */
const WRAPPER_CLASS = 'rte-view-wrapper';

/** A wrapper element: no box of its own, and no host styles. */
export const wrapper = (tag: 'span' | 'div'): HTMLElement => {
    const element = document.createElement(tag);
    element.className = WRAPPER_CLASS;
    element.style.display = 'contents';
    return element;
};

/** Moves the engine's content into `parent`, restoring the caret that the move would collapse. */
const moveContent = (content: HTMLElement, parent: HTMLElement): void => {
    if (content.parentNode === parent) {
        return;
    }
    // Only a focused editor holds the caret, and reading the selection forces a layout.
    if (!content.ownerDocument.activeElement?.contains(content)) {
        parent.append(content);
        return;
    }
    const selection = content.ownerDocument.getSelection();
    const { anchorNode, anchorOffset, focusNode, focusOffset } = selection ?? {};
    const caretInside =
        anchorNode !== null &&
        anchorNode !== undefined &&
        focusNode !== null &&
        focusNode !== undefined &&
        content.contains(anchorNode) &&
        content.contains(focusNode);
    parent.append(content);
    if (selection && caretInside) {
        selection.setBaseAndExtent(anchorNode, anchorOffset ?? 0, focusNode, focusOffset ?? 0);
    }
};

type ContentHoleProps = {
    element: HTMLElement;
    home: HTMLElement;
};

/**
 * Where the component put `{children}`. The content moves in once, when the
 * hole mounts, and back to the view's element (`home`) if the component stops
 * rendering the hole, so the engine's content never leaves the page.
 */
export const ContentHole = ({ element, home }: ContentHoleProps): ReactNode => {
    const place = useCallback((node: HTMLSpanElement | null) => moveContent(element, node ?? home), [element, home]);
    return <span ref={place} className={WRAPPER_CLASS} style={{ display: 'contents' }} />;
};
