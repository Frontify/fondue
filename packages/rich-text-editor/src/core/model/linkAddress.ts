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

const HOST_WITH_PORT =
    /^(?:localhost|(?:[\p{L}\p{N}-]+\.)+\p{L}[\p{L}\p{N}-]+|\d{1,3}(?:\.\d{1,3}){3}|\[[\da-f:.]+\]):\d{1,5}(?=$|[/?#])/iu;

/**
 * Whether an address starts with a host and a port, such as `example.com:8080/page`. A browser reads the host as a
 * scheme; only a dotted domain, an IP address or localhost counts, so `javascript:0/…` does not.
 */
export const startsWithHostAndPort = (address: string): boolean => {
    return HOST_WITH_PORT.test(address);
};
