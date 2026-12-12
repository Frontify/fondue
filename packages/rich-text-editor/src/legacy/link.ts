/* (c) Copyright Frontify Ltd., all rights reserved. */

import { decodeHTMLAttribute } from 'entities';

import { type LinkAppearance, type LinkValue } from './types';
import { LEGACY_CHOSEN_LINK_KEY, LEGACY_URL_KEY } from './vocabulary';

const NEW_TAB_TARGET = '_blank';
const SAME_TAB_TARGET = '_self';
const NEW_TAB_TARGETS = new Set<string>([NEW_TAB_TARGET, '_new']);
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

/** What a link of the new format carries, in the shape both directions work with. */
export type LinkParts = Pick<LinkValue, 'href'> & { openInNewTab: boolean; appearance: LinkAppearance | undefined };
type LinkReading = { status: 'exact' | 'closest'; parts: LinkParts } | { status: 'unwritable' };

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

/** Builds the new format's link value; it stores `openInNewTab` only when set. */
export const createLinkValue = (parts: LinkParts): LinkValue => {
    const { href, openInNewTab, appearance } = parts;

    let link: LinkValue = { href };
    if (appearance !== undefined) {
        link = { href, appearance };
    }

    if (openInNewTab) {
        link.openInNewTab = true;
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

/** Writes the legacy `target` of an anchor: the legacy editor stores none for the same tab. */
export const writeAnchorTarget = (openInNewTab: boolean): string | undefined => {
    if (openInNewTab) {
        return NEW_TAB_TARGET;
    }

    return undefined;
};

/** Writes the legacy `target` of a button: the legacy editor stores none for a new tab, which readers and the published page take as a new tab. */
export const writeButtonTarget = (openInNewTab: boolean): string | undefined => {
    if (openInNewTab) {
        return undefined;
    }

    return SAME_TAB_TARGET;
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

/** Accepts a non-empty relative reference or an http, https, mailto or tel link without credentials, both as stored and as an HTML attribute decodes it; the stored value has no control characters, `"`, `<` or `>`. */
export const isSafeHref = (href: unknown): href is string => {
    if (typeof href !== 'string' || !hasSafeCharacters(href)) {
        return false;
    }

    // Legacy button HTML prints the address unescaped, so the address a browser decodes from it must go somewhere safe too.
    return hasSafeTarget(href) && hasSafeTarget(decodeHTMLAttribute(href));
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

    const href: unknown = Reflect.get(value, HREF_KEY);
    if (!isSafeHref(href)) {
        return { status: 'unwritable' };
    }

    const openInNewTab: unknown = Reflect.get(value, 'openInNewTab');
    const appearance: unknown = Reflect.get(value, 'appearance');
    const buttonAppearance = readButtonAppearance(appearance);
    const parts: LinkParts = { href, openInNewTab: openInNewTab === true, appearance: buttonAppearance };
    const hasUndeclaredKey = Object.keys(value).some((key) => !LINK_VALUE_KEYS.has(key));
    const hasUnknownTab = openInNewTab !== undefined && openInNewTab !== true;
    const hasUnknownAppearance = appearance !== undefined && buttonAppearance === undefined;
    if (hasUndeclaredKey || hasUnknownTab || hasUnknownAppearance) {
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
const LINK_VALUE_KEYS: ReadonlySet<string> = new Set([HREF_KEY, 'openInNewTab', 'appearance']);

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
