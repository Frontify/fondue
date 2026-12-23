/* (c) Copyright Frontify Ltd., all rights reserved. */

/** The schemes a stored link address may use, without their colons. */
export const LINK_SCHEMES: ReadonlySet<string> = new Set<string>([
    'http',
    'https',
    'mailto',
    'tel',
    'ftp',
    'sms',
    'slack',
    'msteams',
    'whatsapp',
    'zoommtg',
]);

// The host is a bracketed address or everything before the first colon.
const HOST_AND_PORT = /^(\[[^\]]*\]|[^/?#:]*):\d{1,5}(?=$|[/?#])/u;
const LOCALHOST = /^localhost$/iu;
const DOMAIN_NAME = /^(?:[\p{L}\p{N}_-]+\.)+\p{L}[\p{L}\p{N}-]+$/iu;
const IPV4_ADDRESS = /^\d{1,3}(?:\.\d{1,3}){3}$/u;
const BRACKETED_IPV6_ADDRESS = /^\[[\da-f:.]+\]$/iu;
const HOST_PATTERNS = [LOCALHOST, DOMAIN_NAME, IPV4_ADDRESS, BRACKETED_IPV6_ADDRESS];

/**
 * Whether an address starts with a host and a port, such as `example.com:8080/page`. A browser may read the host as a
 * scheme; only a dotted domain, an IP address or localhost counts, so `javascript:0/…` does not.
 */
export const startsWithHostAndPort = (address: string): boolean => {
    const host = HOST_AND_PORT.exec(address)?.[1];

    if (host === undefined) {
        return false;
    }

    return HOST_PATTERNS.some((pattern) => pattern.test(host));
};
