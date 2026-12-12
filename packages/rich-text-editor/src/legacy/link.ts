/* (c) Copyright Frontify Ltd., all rights reserved. */

import { type LinkAppearance, type LinkValue } from './types';

const NEW_TAB_TARGET = '_blank';
const NEW_TAB_TARGETS = [NEW_TAB_TARGET, '_new'];
const MAX_HREF_LENGTH = 2048;
const ALLOWED_SCHEMES = ['http', 'https', 'mailto', 'tel'];
const CREDENTIAL_SCHEMES = ['http', 'https'];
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

type LinkParts = { href: string; openInNewTab: boolean; appearance: LinkAppearance | undefined };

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
    return typeof target === 'string' && NEW_TAB_TARGETS.includes(target);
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

/** Accepts a non-empty relative reference or an http, https, mailto or tel link, without control characters, `"`, `<`, `>` or credentials. */
export const isSafeHref = (href: unknown): href is string => {
    if (typeof href !== 'string' || href === '' || href.length > MAX_HREF_LENGTH || hasControlCharacter(href)) {
        return false;
    }

    if (MARKUP_CHARACTER_PATTERN.test(href)) {
        return false;
    }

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

    if (!ALLOWED_SCHEMES.includes(scheme)) {
        return false;
    }

    if (CREDENTIAL_SCHEMES.includes(scheme)) {
        return isCredentialFree(AUTHORITY_PATTERN.exec(reference));
    }

    return true;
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
