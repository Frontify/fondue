/* (c) Copyright Frontify Ltd., all rights reserved. */

import { decodeHTMLAttribute, escapeUTF8 } from 'entities';

import { type LinkAppearance, type LinkValue } from './types';
import { LEGACY_CHOSEN_LINK_KEY, LEGACY_TARGET_KEY, LEGACY_URL_KEY } from './vocabulary';

const NEW_TAB_TARGET = '_blank';
const SAME_TAB_TARGET = '_self';
const NEW_TAB_TARGETS = new Set<string>([NEW_TAB_TARGET, '_new']);
// A browsing-context name or keyword; legacy serializers print a stored target raw, so nothing else is kept.
const TARGET_NAME_PATTERN = /^[\w-]{1,64}$/;
const MAX_HREF_LENGTH = 2048;
const ALLOWED_SCHEMES = new Set<string>(['http', 'https', 'mailto', 'tel']);
const CREDENTIAL_SCHEMES = new Set<string>(['http', 'https']);
const SCHEME_PATTERN = /^([^/?#:]*):/;
const NETWORK_PATH_PATTERN = /^[/\\]{2,}([^/\\?#]*)/;
const AUTHORITY_PATTERN = /^[^:]*:[/\\]*([^/\\?#]*)/;
const CREDENTIALS_SEPARATOR = '@';
// The lookbehind keeps a long run of spaces from being rescanned from every position inside it.
const EDGE_SPACES_PATTERN = /^ +|(?<! ) +$/g;
// The same characters the new editor refuses in an href, so a link it would drop is never read as exact.
const CONTROL_CHARACTER_PATTERN = /[\u0000-\u001F\u007F-\u009F]/;
// A browser never needs these raw in an address, and they can end the attribute or tag a link is written into.
const MARKUP_CHARACTER_PATTERN = /["<>]/;

/** A link value of the new format, plus the legacy `target` the reader keeps when the usual write would differ. */
export type ReadLinkValue = LinkValue & { target?: string };

/** What a link of the new format carries, in the shape both directions work with. */
export type LinkParts = Pick<LinkValue, 'href'> & {
    openInNewTab: boolean;
    appearance: LinkAppearance | undefined;
    target: string | undefined;
};

type LinkReading = { status: 'exact' | 'closest'; parts: LinkParts } | { status: 'unwritable' };

export type LinkTargetKind = 'anchor' | 'button';

// Every button appearance the new format has; a release that adds one fails typecheck here.
const BUTTON_STYLES: Record<LinkAppearance, true> = {
    primary: true,
    secondary: true,
    tertiary: true,
};

const isButtonStyle = (value: string): value is LinkAppearance => {
    return Object.keys(BUTTON_STYLES).includes(value);
};

/** Reads a legacy `buttonStyle`, or undefined when it is not one of the three the new format has. */
export const readButtonAppearance = (value: unknown): LinkAppearance | undefined => {
    if (typeof value !== 'string' || !isButtonStyle(value)) {
        return undefined;
    }

    return value;
};

/** Builds the new format's link value; it stores `openInNewTab` and `target` only when set. */
export const createLinkValue = (parts: LinkParts): ReadLinkValue => {
    const { href, openInNewTab, appearance, target } = parts;

    let link: ReadLinkValue = { href };
    if (appearance !== undefined) {
        link = { href, appearance };
    }

    if (openInNewTab) {
        link.openInNewTab = true;
    }

    if (target !== undefined) {
        link.target = target;
    }

    return link;
};

/** Reads a legacy `target`: `_blank` and `_new` open a new tab, every other value and a missing one the same tab. */
export const readsAsNewTab = (target: unknown): boolean => {
    return typeof target === 'string' && NEW_TAB_TARGETS.has(target);
};

/** Whether a legacy `target` is one legacy serializers print safely: the new tab or the same tab. */
export const isSafeTarget = (target: unknown): boolean => {
    return target === NEW_TAB_TARGET || target === SAME_TAB_TARGET;
};

/** The safe target an element kept whole writes for a stored one: the safe ones as stored, any other new-tab target as `_blank`, else none. */
export const readSafeTarget = (target: unknown): string | undefined => {
    if (isSafeTarget(target) && typeof target === 'string') {
        return target;
    }

    if (readsAsNewTab(target)) {
        return NEW_TAB_TARGET;
    }

    return undefined;
};

/** Accepts a stored `target` that is a browsing-context name or keyword, which is safe to print raw. */
export const isKeepableTarget = (target: unknown): target is string => {
    return typeof target === 'string' && TARGET_NAME_PATTERN.test(target);
};

/** The value the writer gives a link of this kind and tab state when it has no stored target to write back. */
export const readUsualTarget = (kind: LinkTargetKind, openInNewTab: boolean): string | undefined => {
    switch (kind) {
        case 'anchor':
            if (openInNewTab) {
                return NEW_TAB_TARGET;
            }

            return undefined;
        case 'button':
            if (openInNewTab) {
                return undefined;
            }

            return SAME_TAB_TARGET;
    }
};

/** Reads the stored `target` to keep: a keepable one that is not what the writer gives this kind and tab state. */
export const readKeptTarget = (target: unknown, kind: LinkTargetKind, openInNewTab: boolean): string | undefined => {
    if (!isKeepableTarget(target) || target === readUsualTarget(kind, openInNewTab)) {
        return undefined;
    }

    return target;
};

/** Writes the legacy `target`: the stored one while it still means the author's tab state, else the usual one. */
export const writeLinkTarget = (
    kind: LinkTargetKind,
    openInNewTab: boolean,
    storedTarget: unknown,
): string | undefined => {
    if (isKeepableTarget(storedTarget) && readsAsNewTab(storedTarget) === openInNewTab) {
        return storedTarget;
    }

    return readUsualTarget(kind, openInNewTab);
};

const trimSpaces = (href: string): string => {
    return href.replaceAll(EDGE_SPACES_PATTERN, '');
};

const hasControlCharacter = (href: string): boolean => {
    return CONTROL_CHARACTER_PATTERN.test(href);
};

const readScheme = (href: string): string | null => {
    const match = SCHEME_PATTERN.exec(href);
    if (match === null) {
        return null;
    }

    return match[1]!.toLowerCase();
};

// URL.canParse is newer than the ES2021 target, so credentials are read from the authority; special schemes ignore the slashes.
const isCredentialFree = (authority: RegExpExecArray | null): boolean => {
    if (authority === null) {
        return true;
    }

    return !authority[1]!.includes(CREDENTIALS_SEPARATOR);
};

const hasSafeCharacters = (href: string): boolean => {
    if (href === '' || href.length > MAX_HREF_LENGTH || hasControlCharacter(href)) {
        return false;
    }

    return !MARKUP_CHARACTER_PATTERN.test(href);
};

const hasSafeTarget = (href: string): boolean => {
    // Browsers strip the spaces around an href before they read it.
    const reference = trimSpaces(href);
    if (reference === '') {
        return false;
    }

    const scheme = readScheme(reference);
    if (scheme === null) {
        // Browsers read two or more slashes of either kind as a network path, which can carry credentials too.
        return isCredentialFree(NETWORK_PATH_PATTERN.exec(reference));
    }

    if (!ALLOWED_SCHEMES.has(scheme)) {
        return false;
    }

    if (CREDENTIAL_SCHEMES.has(scheme)) {
        return isCredentialFree(AUTHORITY_PATTERN.exec(reference));
    }

    return true;
};

/** Accepts a non-empty relative reference or an http, https, mailto or tel link without credentials, both as stored and as an HTML attribute decodes it; the stored value has no control characters, `"`, `<` or `>`, and its decoded form has no control character. */
export const isSafeHref = (href: unknown): href is string => {
    if (typeof href !== 'string' || !hasSafeCharacters(href)) {
        return false;
    }

    // Legacy button HTML prints the address unescaped, so the address a browser decodes from it must go somewhere safe too.
    const decoded = decodeHTMLAttribute(href);
    // Browsers strip a tab or line feed from an address, so one that decoding adds could hide a network path.
    if (hasControlCharacter(decoded)) {
        return false;
    }

    return hasSafeTarget(href) && hasSafeTarget(decoded);
};

/** Reads the address a browser reaches from a legacy button `url`, which the button HTML prints unescaped, or undefined when it is not safe. */
export const readButtonHref = (stored: unknown): string | undefined => {
    if (!isSafeHref(stored)) {
        return undefined;
    }

    return decodeHTMLAttribute(stored);
};

/** Reads the `url` the writer gives a link: a button address is entity-encoded, an anchor address stays as it is; undefined when it is not safe. */
const readWrittenHref = (href: unknown, appearance: LinkAppearance | undefined): string | undefined => {
    if (typeof href !== 'string') {
        return undefined;
    }

    let written = href;
    if (appearance !== undefined) {
        written = escapeUTF8(href);
    }

    if (!isSafeHref(written)) {
        return undefined;
    }

    return written;
};

const readStoredTarget = (target: unknown): string | undefined => {
    if (typeof target === 'string') {
        return target;
    }

    return undefined;
};

/**
 * Reads a stored link value back into its parts. A safe link with an unknown part reads as the closest link, which
 * drops only that part: an undeclared key is left out, an `openInNewTab` other than true opens in the same tab and an
 * unknown appearance makes a plain link. A known tab and appearance stay.
 */
export const readLinkValue = (value: unknown): LinkReading => {
    if (typeof value !== 'object' || value === null) {
        return { status: 'unwritable' };
    }

    const appearance: unknown = Reflect.get(value, 'appearance');
    const buttonAppearance = readButtonAppearance(appearance);
    const href = readWrittenHref(Reflect.get(value, HREF_KEY), buttonAppearance);
    if (href === undefined) {
        return { status: 'unwritable' };
    }

    const openInNewTab: unknown = Reflect.get(value, 'openInNewTab');
    const target: unknown = Reflect.get(value, LEGACY_TARGET_KEY);
    const parts: LinkParts = {
        href,
        openInNewTab: openInNewTab === true,
        appearance: buttonAppearance,
        target: readStoredTarget(target),
    };
    const hasUndeclaredKey = Object.keys(value).some((key) => !LINK_VALUE_KEYS.has(key));
    const hasUnknownTab = openInNewTab !== undefined && openInNewTab !== true;
    const hasUnknownAppearance = appearance !== undefined && buttonAppearance === undefined;
    const hasUnknownTarget = target !== undefined && !isKeepableTarget(target);
    if (hasUndeclaredKey || hasUnknownTab || hasUnknownAppearance || hasUnknownTarget) {
        return { status: 'closest', parts };
    }

    return { status: 'exact', parts };
};

/** Reads `chosenLink.searchResult.link` of a legacy link, or undefined when the chosen link has none. */
export const readSearchResultLink = (chosenLink: object): unknown => {
    if (!('searchResult' in chosenLink)) {
        return undefined;
    }

    const { searchResult } = chosenLink;
    if (typeof searchResult !== 'object' || searchResult === null || !('link' in searchResult)) {
        return undefined;
    }

    return searchResult.link;
};

export const LINK_KEY = 'link';
const HREF_KEY = 'href';
const ADDRESS_KEYS = [LEGACY_URL_KEY, HREF_KEY];
const LINK_VALUE_KEYS: ReadonlySet<string> = new Set([HREF_KEY, 'openInNewTab', 'appearance', LEGACY_TARGET_KEY]);

const readLinkHref = (link: object): unknown => Reflect.get(link, HREF_KEY);

// Keys whose object value holds an address: the legacy chosen link, and the new format's link of a text.
const NESTED_ADDRESS_READERS = [
    { key: LEGACY_CHOSEN_LINK_KEY, readAddress: readSearchResultLink },
    { key: LINK_KEY, readAddress: readLinkHref },
];

const hasUnsafeNestedAddress = (node: object, key: string, readAddress: (value: object) => unknown): boolean => {
    if (!Object.keys(node).includes(key)) {
        return false;
    }

    const value: unknown = Reflect.get(node, key);
    if (typeof value !== 'object' || value === null) {
        return false;
    }

    const address = readAddress(value);

    return address !== undefined && !isSafeHref(address);
};

/** Reads every address the node holds directly, from the same keys `deleteUnsafeAddresses` checks. */
export const readAddresses = (node: object): unknown[] => {
    const addresses: unknown[] = [];

    for (const key of ADDRESS_KEYS) {
        if (Object.keys(node).includes(key)) {
            addresses.push(Reflect.get(node, key));
        }
    }

    for (const { key, readAddress } of NESTED_ADDRESS_READERS) {
        if (!Object.keys(node).includes(key)) {
            continue;
        }

        const value: unknown = Reflect.get(node, key);
        if (typeof value !== 'object' || value === null) {
            continue;
        }

        const address = readAddress(value);
        if (address !== undefined) {
            addresses.push(address);
        }
    }

    return addresses;
};

/** Deletes every unsafe address the node holds directly, and says whether it deleted one. */
export const deleteUnsafeAddresses = (node: object): boolean => {
    let hasDeleted = false;

    for (const key of ADDRESS_KEYS) {
        if (Object.keys(node).includes(key) && !isSafeHref(Reflect.get(node, key))) {
            Reflect.deleteProperty(node, key);
            hasDeleted = true;
        }
    }

    for (const { key, readAddress } of NESTED_ADDRESS_READERS) {
        if (hasUnsafeNestedAddress(node, key, readAddress)) {
            Reflect.deleteProperty(node, key);
            hasDeleted = true;
        }
    }

    return hasDeleted;
};
