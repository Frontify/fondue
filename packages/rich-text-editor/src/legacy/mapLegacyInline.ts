/* (c) Copyright Frontify Ltd., all rights reserved. */

import { isDeepEqual } from './copyValue';
import { isDrawnAsBlock, isLegacyText } from './legacyNode';
import {
    LINK_VALUE_KEYS,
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
    copyUndeclaredProperties,
    isOpenText,
    report,
} from './mapLegacyText';
import {
    type LegacyElement,
    type LegacyNode,
    type LegacyRichTextPath,
    type LegacyRichTextNormalizedCode,
    type LinkAppearance,
    type MentionInline,
    type OpenInline,
} from './types';
import {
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

export type InlineElementOptions = Pick<
    TextLeafOptions,
    'path' | 'blockStyle' | 'styleSource' | 'impliedTextStyle' | 'link' | 'context'
>;
/** Options for the children of an element: `path` is the element's, and `firstIndex` is the index of the first child in it. */
export type InlineChildrenOptions = InlineElementOptions & { firstIndex: number };

type LinkReading =
    | { status: 'linked'; link: ReadLinkValue }
    | { status: 'button-style-unknown'; link: ReadLinkValue }
    | { status: 'target-unknown'; link: ReadLinkValue }
    | { status: 'chosen-link-dropped'; link: ReadLinkValue }
    | { status: 'link-conflict'; link: ReadLinkValue }
    | { status: 'unsafe' };
type EditorView = { url: unknown; target: unknown; searchResultLink: unknown; chosenOpenInNewTab: unknown };

const LINK_KEYS = [LEGACY_TYPE_KEY, LEGACY_CHILDREN_KEY, LEGACY_URL_KEY, LEGACY_TARGET_KEY, LEGACY_CHOSEN_LINK_KEY];
const BUTTON_KEYS = [...LINK_KEYS, LEGACY_BUTTON_STYLE_KEY];
const LEGACY_MENTION_KEYS = [
    LEGACY_TYPE_KEY,
    LEGACY_CHILDREN_KEY,
    LEGACY_VALUE_KEY,
    LEGACY_ID_KEY,
    LEGACY_CATEGORY_KEY,
];
// Keys the new format's mention gives a meaning of its own; a legacy value under them must not read as that meaning.
const RESERVED_MENTION_KEYS: readonly (keyof MentionInline)[] = ['username', 'name', 'kind'];

const DEFAULT_BUTTON_APPEARANCE: LinkAppearance = 'primary';
const SPACE = ' ';

const LINK_REVIEW_CODES: Record<LinkReading['status'], LegacyRichTextNormalizedCode | null> = {
    linked: null,
    'button-style-unknown': 'button-style-unknown',
    'target-unknown': 'property-dropped',
    'chosen-link-dropped': 'property-dropped',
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

const reportNonTextMentionValue = (element: LegacyElement, path: LegacyRichTextPath, context: MappingContext): void => {
    if (LEGACY_VALUE_KEY in element && typeof element[LEGACY_VALUE_KEY] !== 'string') {
        report(context, 'property-dropped', path);
    }
};

// A mention read as text keeps no property, and a value that is not text has no name to give the mention.
const reportDroppedMentionProperties = (
    element: LegacyElement,
    path: LegacyRichTextPath,
    context: MappingContext,
): void => {
    const keys = Object.keys(element);
    for (const key of keys) {
        if (!LEGACY_MENTION_KEYS.includes(key)) {
            report(context, 'property-dropped', path);
        }
    }

    reportNonTextMentionValue(element, path, context);
};

// A mention the host cannot show reads as the text legacy stored for it, or is dropped without one.
const appendMentionText = (output: OpenInline[], element: LegacyElement, options: InlineElementOptions): void => {
    const { path, context } = options;
    const legacyValue = element[LEGACY_VALUE_KEY];

    report(context, 'mention-unresolved', path);
    if (typeof legacyValue === 'string') {
        appendTextLeaf(output, { text: legacyValue }, options);
    }
};

const appendMention = (output: OpenInline[], element: LegacyElement, options: InlineElementOptions): void => {
    const { path, context } = options;
    const reference = readMentionReference(element);
    const { resolveMention } = context;
    // A host without mentions has nowhere to show one, and a mention with an unknown category would be none to look up.
    if (reference.status === 'unknown' || resolveMention === undefined) {
        reportDroppedMentionProperties(element, path, context);
        appendMentionText(output, element, options);

        return;
    }

    const legacyValue = element[LEGACY_VALUE_KEY];
    const mention: MentionInline = { type: 'mention', id: reference.id, username: '', name: '' };
    copyUndeclaredProperties({
        element,
        acceptedKeys: LEGACY_MENTION_KEYS,
        reservedKeys: RESERVED_MENTION_KEYS,
        target: mention,
        path,
        context,
    });
    reportNonTextMentionValue(element, path, context);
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
        if (isLegacyText(child)) {
            return child.text.split(LINE_BREAK).some((part) => part !== '');
        }

        // An element inside the link is replaced by its content, which keeps the link.
        return hasLinkableText(child);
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
const repeatsPreviousLink = (output: OpenInline[], link: ReadLinkValue): boolean => {
    const previous: OpenInline | undefined = output[output.length - 1];

    return previous !== undefined && isOpenText(previous) && isDeepEqual(previous.link, link);
};

const readLinkReading = (element: LegacyElement): LinkReading => {
    if (element.type === LEGACY_BUTTON_TYPE) {
        return readButton(element);
    }

    return readAnchor(element);
};

const readAcceptedLinkKeys = (element: LegacyElement): string[] => {
    if (element.type === LEGACY_BUTTON_TYPE) {
        return BUTTON_KEYS;
    }

    return LINK_KEYS;
};

// An unsafe address leaves no link to keep the other keys on, so they go with it.
const readKeptLink = (
    element: LegacyElement,
    reading: LinkReading,
    options: InlineElementOptions,
): ReadLinkValue | undefined => {
    const { path, context } = options;
    let link: ReadLinkValue | undefined;

    if (reading.status !== 'unsafe') {
        link = reading.link;
        copyUndeclaredProperties({
            element,
            acceptedKeys: readAcceptedLinkKeys(element),
            reservedKeys: LINK_VALUE_KEYS,
            target: link,
            path,
            context,
        });
    }

    const reviewCode = LINK_REVIEW_CODES[reading.status];
    if (reviewCode !== null) {
        report(context, reviewCode, path);
    }

    return link;
};

// The two links stay two only for a button, which the writer can tell apart by a space between them.
const separateRepeatedLink = (output: OpenInline[], element: LegacyElement, options: InlineElementOptions): void => {
    const { path, blockStyle, styleSource, impliedTextStyle, context } = options;

    if (element.type !== LEGACY_BUTTON_TYPE) {
        report(context, 'link-merged', path);

        return;
    }

    report(context, 'button-repeated', path);
    appendTextLeaf(output, { text: SPACE }, { path, blockStyle, styleSource, impliedTextStyle, context });
};

// A button draws no break, so each one reads as a space.
const replaceLineBreaks = (child: LegacyNode): LegacyNode => {
    if (!isLegacyText(child)) {
        return child;
    }

    return { ...child, text: child.text.replaceAll(LINE_BREAK, SPACE) };
};

const appendInlineChild = (output: OpenInline[], child: LegacyNode, options: InlineElementOptions): void => {
    if (isLegacyText(child)) {
        appendTextLeaf(output, child, options);
    } else {
        appendInlineElement(output, child, options);
    }
};

// Legacy draws a block child on a line of its own, and a line break keeps that when the content reads as one line.
export const appendInlineChildren = (
    output: OpenInline[],
    children: LegacyNode[],
    options: InlineChildrenOptions,
): void => {
    const { path, firstIndex, blockStyle, styleSource, impliedTextStyle, link, context } = options;
    let isAfterBlock = false;

    for (let index = 0; index < children.length; index++) {
        const child = children[index]!;
        const childOptions: InlineElementOptions = {
            path: [...path, firstIndex + index],
            blockStyle,
            styleSource,
            impliedTextStyle,
            link,
            context,
        };
        const isBlock = isDrawnAsBlock(child);

        if (index > 0 && (isBlock || isAfterBlock)) {
            appendTextLeaf(output, { text: LINE_BREAK }, childOptions);
        }

        isAfterBlock = isBlock;
        appendInlineChild(output, child, childOptions);
    }
};

const appendLink = (output: OpenInline[], element: LegacyElement, options: InlineElementOptions): void => {
    const { path, blockStyle, styleSource, impliedTextStyle, context } = options;
    let link = readKeptLink(element, readLinkReading(element), options);

    if (link !== undefined && !hasLinkableText(element)) {
        report(context, 'link-empty', path);
        link = undefined;
    }

    if (link !== undefined && repeatsPreviousLink(output, link)) {
        separateRepeatedLink(output, element, options);
    }

    let children = element.children;
    if (link !== undefined && hasButtonLineBreak(element)) {
        report(context, 'button-line-break', path);
        children = children.map(replaceLineBreaks);
    }

    appendInlineChildren(output, children, {
        path,
        firstIndex: 0,
        blockStyle,
        styleSource,
        impliedTextStyle,
        link,
        context,
    });
};

const MAPPED_INLINE_TYPES: ReadonlySet<string> = new Set([LEGACY_LINK_TYPE, LEGACY_BUTTON_TYPE, LEGACY_MENTION_TYPE]);

/** Whether the reader replaces an inline element of this type by its content, rather than mapping it to a link or mention. */
export const isFlattenedInlineType = (type: string): boolean => {
    return !MAPPED_INLINE_TYPES.has(type);
};

// An unknown inline element is replaced by its content, so the text it held keeps its marks and the link around it.
const flattenInlineElement = (output: OpenInline[], element: LegacyElement, options: InlineElementOptions): void => {
    report(options.context, 'unknown-element', options.path);

    appendInlineChildren(output, element.children, { ...options, firstIndex: 0 });
};

export const appendInlineElement = (
    output: OpenInline[],
    element: LegacyElement,
    options: InlineElementOptions,
): void => {
    if (isFlattenedInlineType(element.type)) {
        flattenInlineElement(output, element, options);

        return;
    }

    if (element.type === LEGACY_MENTION_TYPE) {
        appendMention(output, element, options);

        return;
    }

    appendLink(output, element, options);
};
