/* (c) Copyright Frontify Ltd., all rights reserved. */

import { decodeHTMLAttribute } from 'entities';

import { type LinkAppearance, type LinkValue } from './types';
import { LEGACY_CHOSEN_LINK_KEY, LEGACY_URL_KEY } from './vocabulary';

const NEW_TAB_TARGET = '_blank';
const NEW_TAB_TARGETS = new Set<string>([NEW_TAB_TARGET, '_new']);
const SAME_TAB_BUTTON_TARGET = '_self';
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

type LinkParts = Pick<LinkValue, 'href'> & {
    openInNewTab: boolean;
    appearance: LinkAppearance | undefined;
    target: string | undefined;
};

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

/** Accepts a stored `target` that is a browsing-context name or keyword, which is safe to print raw. */
export const isKeepableTarget = (target: unknown): target is string => {
    return typeof target === 'string' && TARGET_NAME_PATTERN.test(target);
};

// The value the writer gives a link of this kind and tab state when it has no stored target to write back.
const readUsualTarget = (kind: LinkTargetKind, openInNewTab: boolean): string | undefined => {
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

            return SAME_TAB_BUTTON_TARGET;
    }
};

/** Reads the stored `target` to keep: a keepable one that is not what the writer gives this kind and tab state. */
export const readKeptTarget = (target: unknown, kind: LinkTargetKind, openInNewTab: boolean): string | undefined => {
    if (!isKeepableTarget(target) || target === readUsualTarget(kind, openInNewTab)) {
        return undefined;
    }

    return target;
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
