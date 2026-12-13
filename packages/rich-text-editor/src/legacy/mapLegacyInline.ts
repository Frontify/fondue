/* (c) Copyright Frontify Ltd., all rights reserved. */

import { isDeepEqual } from './copyValue';
import { isLegacyText } from './legacyNode';
import {
    type ReadLinkValue,
    createLinkValue,
    isKeepableTarget,
    isSafeHref,
    readButtonAppearance,
    readKeptTarget,
    readSearchResultLink,
    readsAsNewTab,
} from './link';
import {
    type MappingContext,
    type TextLeafOptions,
    appendTextLeaf,
    isOpenText,
    keepWhole,
    report,
} from './mapLegacyText';
import {
    type LegacyElement,
    type LegacyRichTextPath,
    type LegacyRichTextReaderCode,
    type LegacyRichTextReaderDiagnostic,
    type LinkAppearance,
    type LinkValue,
    type MentionInline,
    type OpenInline,
} from './types';
import {
    KEPT_WHOLE_TYPES,
    LEGACY_BUTTON_STYLE_KEY,
    LEGACY_BUTTON_TYPE,
    LEGACY_CATEGORY_KEY,
    LEGACY_CHILDREN_KEY,
    LEGACY_CHOSEN_LINK_KEY,
    LEGACY_ID_KEY,
    LEGACY_LINK_TYPE,
    LEGACY_MENTION_TYPE,
    LEGACY_TARGET_KEY,
    LEGACY_TYPE_KEY,
    LEGACY_URL_KEY,
    LEGACY_VALUE_KEY,
    LINE_BREAK,
    readMentionReference,
} from './vocabulary';

export type InlineElementOptions = Pick<TextLeafOptions, 'path' | 'blockStyle' | 'styleSource' | 'context'>;

type LinkReading =
    | { status: 'linked'; link: ReadLinkValue }
    | { status: 'button-style-unknown'; link: ReadLinkValue }
    | { status: 'target-unknown'; link: ReadLinkValue }
    | { status: 'chosen-link-dropped'; link: ReadLinkValue }
    | { status: 'link-conflict'; link: ReadLinkValue }
    | { status: 'unsafe' };
type LinkDecision = { status: 'link' } | { status: 'kept-whole'; diagnostics: LegacyRichTextReaderDiagnostic[] };
type EditorView = { url: unknown; target: unknown; searchResultLink: unknown; chosenOpenInNewTab: unknown };

const LINK_KEYS = new Set<string>([
    LEGACY_TYPE_KEY,
    LEGACY_CHILDREN_KEY,
    LEGACY_URL_KEY,
    LEGACY_TARGET_KEY,
    LEGACY_CHOSEN_LINK_KEY,
]);
const BUTTON_KEYS = new Set<string>([...LINK_KEYS, LEGACY_BUTTON_STYLE_KEY]);
const LEGACY_MENTION_KEYS = new Set<string>([
    LEGACY_TYPE_KEY,
    LEGACY_CHILDREN_KEY,
    LEGACY_VALUE_KEY,
    LEGACY_ID_KEY,
    LEGACY_CATEGORY_KEY,
]);

const DEFAULT_BUTTON_APPEARANCE: LinkAppearance = 'primary';

const LINK_REVIEW_CODES: Record<LinkReading['status'], LegacyRichTextReaderCode | null> = {
    linked: null,
    'button-style-unknown': 'button-style-unknown',
    'target-unknown': 'unknown-property',
    'chosen-link-dropped': 'unknown-property',
    'link-conflict': 'link-conflict',
    unsafe: 'link-unsafe',
};

// A missing target is a valid link; any other value must be a name the reader can keep.
const isUnknownTarget = (target: unknown): boolean => {
    return target !== undefined && target !== null && !isKeepableTarget(target);
};

// The legacy editor reads the url and target of an anchor; the legacy display reads its chosen link.
const editorViewDiffers = (view: EditorView): boolean => {
    const { url, target, searchResultLink, chosenOpenInNewTab } = view;
    const addressDiffers = Boolean(url) && Boolean(searchResultLink) && url !== searchResultLink;
    const tabDiffers = readsAsNewTab(target) !== Boolean(chosenOpenInNewTab);

    return addressDiffers || tabDiffers;
};

// The new format's link has no place for a chosen link, so a link that held one loses it.
const readLinkedStatus = (element: LegacyElement, link: ReadLinkValue): LinkReading => {
    if (element[LEGACY_CHOSEN_LINK_KEY]) {
        return { status: 'chosen-link-dropped', link };
    }

    return { status: 'linked', link };
};

const readAnchor = (element: LegacyElement): LinkReading => {
    const chosenLink = element[LEGACY_CHOSEN_LINK_KEY];
    const url = element[LEGACY_URL_KEY];
    const target = element[LEGACY_TARGET_KEY];
    let href: unknown = url;
    let openInNewTab = readsAsNewTab(target);
    let hasKnownChosenLink = true;
    let hasEditorConflict = false;

    if (typeof chosenLink === 'object' && chosenLink !== null) {
        const searchResultLink = readSearchResultLink(chosenLink);
        if (typeof searchResultLink === 'string' && searchResultLink !== '') {
            href = searchResultLink;
        }

        let chosenOpenInNewTab: unknown;
        if ('openInNewTab' in chosenLink) {
            chosenOpenInNewTab = chosenLink.openInNewTab;
        }

        // The legacy display opens a new tab for any truthy value; only the boolean ones are the stored shape.
        openInNewTab = Boolean(chosenOpenInNewTab);
        hasKnownChosenLink =
            typeof chosenOpenInNewTab === 'boolean' || chosenOpenInNewTab === undefined || chosenOpenInNewTab === null;
        hasEditorConflict = editorViewDiffers({ url, target, searchResultLink, chosenOpenInNewTab });
    } else if (chosenLink) {
        // The legacy display takes any truthy chosenLink for a chosen link: no search result and no new tab.
        openInNewTab = false;
        hasKnownChosenLink = false;
    }

    if (!isSafeHref(href)) {
        return { status: 'unsafe' };
    }

    const link = createLinkValue({
        href,
        openInNewTab,
        appearance: undefined,
        target: readKeptTarget(target, 'anchor', openInNewTab),
    });

    // An unreadable chosen link is reviewed as dropped, not as a conflict.
    if (hasEditorConflict && hasKnownChosenLink) {
        return { status: 'link-conflict', link };
    }

    if (isUnknownTarget(target)) {
        return { status: 'target-unknown', link };
    }

    return readLinkedStatus(element, link);
};

const readButton = (element: LegacyElement): LinkReading => {
    const href = element[LEGACY_URL_KEY];
    if (!isSafeHref(href)) {
        return { status: 'unsafe' };
    }

    const target = element[LEGACY_TARGET_KEY];
    const buttonStyle = element[LEGACY_BUTTON_STYLE_KEY];
    let openInNewTab = true;
    if (target !== undefined && target !== null) {
        openInNewTab = readsAsNewTab(target);
    }

    let appearance: LinkAppearance | undefined = DEFAULT_BUTTON_APPEARANCE;
    if (buttonStyle !== undefined && buttonStyle !== null) {
        appearance = readButtonAppearance(buttonStyle);
    }

    const link = createLinkValue({
        href,
        openInNewTab,
        appearance,
        target: readKeptTarget(target, 'button', openInNewTab),
    });
    if (appearance === undefined) {
        return { status: 'button-style-unknown', link };
    }

    if (isUnknownTarget(target)) {
        return { status: 'target-unknown', link };
    }

    return readLinkedStatus(element, link);
};

const reportUnknownMentionProperties = (
    element: LegacyElement,
    path: LegacyRichTextPath,
    context: MappingContext,
): void => {
    const keys = Object.keys(element);
    for (const key of keys) {
        if (!LEGACY_MENTION_KEYS.has(key)) {
            report(context, 'unknown-property', path);
        }
    }

    if (keys.includes(LEGACY_VALUE_KEY) && typeof element[LEGACY_VALUE_KEY] !== 'string') {
        report(context, 'unknown-property', path);
    }
};

const appendMention = (output: OpenInline[], element: LegacyElement, options: InlineElementOptions): void => {
    const { path, context } = options;
    reportUnknownMentionProperties(element, path, context);

    const reference = readMentionReference(element);
    if (reference.status === 'unknown') {
        output.push(keepWhole(element, path, context));

        return;
    }

    const legacyValue = element[LEGACY_VALUE_KEY];
    const { resolveMention } = context;
    if (resolveMention === undefined) {
        // A host without mentions has nowhere to show one, so it reads as the text legacy stored for it.
        report(context, 'mention-unresolved', path);
        if (typeof legacyValue === 'string') {
            appendTextLeaf(output, { text: legacyValue }, options);
        }

        return;
    }

    const mention: MentionInline = { type: 'mention', id: reference.id, username: '', name: '' };
    if (typeof legacyValue === 'string') {
        mention.name = legacyValue;
    }

    const lookup = resolveMention(reference.kind, reference.id);
    switch (lookup.status) {
        case 'resolved':
            mention.username = lookup.username;
            mention.name = lookup.name;
            break;
        case 'unresolved':
            report(context, 'mention-unresolved', path);
            break;
    }

    if (reference.kind !== undefined) {
        mention.kind = reference.kind;
    }

    output.push(mention);
};

// A link lives on text leaves, so one with no text to put it on would lose its url and style.
const hasLinkableText = (element: LegacyElement): boolean => {
    return element.children.some((child) => {
        return isLegacyText(child) && child.text.split(LINE_BREAK).some((part) => part !== '');
    });
};

// A legacy button draws a break inside its box, and the new format's break carries no link.
const hasButtonLineBreak = (element: LegacyElement): boolean => {
    return (
        element.type === LEGACY_BUTTON_TYPE &&
        element.children.some((child) => isLegacyText(child) && child.text.includes(LINE_BREAK))
    );
};

// Two equal links side by side are one run for the new format, which would merge two buttons into one box.
const repeatsPreviousButton = (output: OpenInline[], element: LegacyElement, reading: LinkReading): boolean => {
    if (element.type !== LEGACY_BUTTON_TYPE || reading.status === 'unsafe') {
        return false;
    }

    const previous: OpenInline | undefined = output[output.length - 1];

    return previous !== undefined && isOpenText(previous) && isDeepEqual(previous.link, reading.link);
};

// The first reason that applies wins; any reason keeps the whole element.
const readLinkDecision = (
    output: OpenInline[],
    element: LegacyElement,
    reading: LinkReading,
    path: LegacyRichTextPath,
): LinkDecision => {
    let allowedKeys = LINK_KEYS;
    if (element.type === LEGACY_BUTTON_TYPE) {
        allowedKeys = BUTTON_KEYS;
    }

    const diagnostics: LegacyRichTextReaderDiagnostic[] = [];
    for (const key of Object.keys(element)) {
        if (!allowedKeys.has(key)) {
            diagnostics.push({ code: 'unknown-property', path });
        }
    }

    if (diagnostics.length > 0) {
        return { status: 'kept-whole', diagnostics };
    }

    if (!hasLinkableText(element) || hasButtonLineBreak(element) || repeatsPreviousButton(output, element, reading)) {
        return { status: 'kept-whole', diagnostics };
    }

    return { status: 'link' };
};

const appendLink = (output: OpenInline[], element: LegacyElement, options: InlineElementOptions): void => {
    const { path, blockStyle, styleSource, context } = options;
    let reading: LinkReading;
    if (element.type === LEGACY_BUTTON_TYPE) {
        reading = readButton(element);
    } else {
        reading = readAnchor(element);
    }

    const decision = readLinkDecision(output, element, reading, path);
    if (decision.status === 'kept-whole') {
        for (const diagnostic of decision.diagnostics) {
            report(context, diagnostic.code, diagnostic.path);
        }

        output.push(keepWhole(element, path, context));

        return;
    }

    const reviewCode = LINK_REVIEW_CODES[reading.status];
    if (reviewCode !== null) {
        report(context, reviewCode, path);
    }

    let link: LinkValue | undefined;
    if (reading.status !== 'unsafe') {
        link = reading.link;
    }

    for (let index = 0; index < element.children.length; index++) {
        const child = element.children[index]!;
        const childPath = [...path, index];

        if (isLegacyText(child)) {
            appendTextLeaf(output, child, { path: childPath, blockStyle, styleSource, link, context });
        } else {
            output.push(keepWhole(child, childPath, context));
        }
    }
};

const MAPPED_INLINE_TYPES: ReadonlySet<string> = new Set([LEGACY_LINK_TYPE, LEGACY_BUTTON_TYPE, LEGACY_MENTION_TYPE]);

/** Whether the reader keeps an inline element of this type whole, rather than mapping it to a link or mention. */
export const isInlineKeptWhole = (type: string): boolean => {
    return !MAPPED_INLINE_TYPES.has(type);
};

// An unknown inline element is replaced by its content, so the text it held keeps its marks.
const flattenInlineElement = (output: OpenInline[], element: LegacyElement, options: InlineElementOptions): void => {
    const { path, blockStyle, styleSource, context } = options;
    report(context, 'unknown-element', path);

    for (let index = 0; index < element.children.length; index++) {
        const child = element.children[index]!;
        const childPath = [...path, index];

        if (isLegacyText(child)) {
            appendTextLeaf(output, child, { path: childPath, blockStyle, styleSource, context });
        } else {
            appendInlineElement(output, child, { path: childPath, blockStyle, styleSource, context });
        }
    }
};

export const appendInlineElement = (
    output: OpenInline[],
    element: LegacyElement,
    options: InlineElementOptions,
): void => {
    const { path, context } = options;

    if (KEPT_WHOLE_TYPES.has(element.type)) {
        output.push(keepWhole(element, path, context));

        return;
    }

    if (isInlineKeptWhole(element.type)) {
        flattenInlineElement(output, element, options);

        return;
    }

    if (element.type === LEGACY_MENTION_TYPE) {
        appendMention(output, element, options);

        return;
    }

    appendLink(output, element, options);
};
