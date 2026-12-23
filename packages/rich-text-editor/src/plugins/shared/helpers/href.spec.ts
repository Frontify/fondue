/* (c) Copyright Frontify Ltd., all rights reserved. */

import { describe, expect, it } from 'vitest';

import { LINK_SCHEMES } from '#/core';

import { isLinkablePaste, isSafeHref, isSafeLinkHref, LINKABLE_ADDRESS, toHref } from './href';

describe('toHref', () => {
    it('completes a bare domain, and a local address with a port, to https', () => {
        expect(toHref('example.com')).toBe('https://example.com');
        expect(toHref('  example.com/path?q=1  ')).toBe('https://example.com/path?q=1');
        expect(toHref('localhost:3000')).toBe('https://localhost:3000');
    });

    it('keeps a web, mail or phone link as typed', () => {
        expect(toHref('http://example.com')).toBe('http://example.com');
        expect(toHref('mailto:ana@example.com')).toBe('mailto:ana@example.com');
        expect(toHref('tel:+41441234567')).toBe('tel:+41441234567');
    });

    it('turns an email address into a mail link', () => {
        expect(toHref('ana@example.com')).toBe('mailto:ana@example.com');
    });

    it('keeps relative paths and fragments', () => {
        expect(toHref('/docs/start')).toBe('/docs/start');
        expect(toHref('../up')).toBe('../up');
        expect(toHref('#section')).toBe('#section');
    });

    it('rejects what cannot be a link', () => {
        expect(toHref('')).toBeNull();
        expect(toHref('not a url')).toBeNull();
        expect(toHref('hello')).toBeNull();
        expect(toHref('javascript:alert(1)')).toBeNull();
        expect(toHref('data:text/html,hi')).toBeNull();
        expect(toHref('https://')).toBeNull();
        expect(toHref('javascript:0/alert(1)')).toBeNull();
        expect(toHref('javascript:1')).toBeNull();
    });
});

describe('isSafeHref', () => {
    it('allows web, mail, phone and relative links', () => {
        for (const href of [
            'https://example.com',
            'http://x.y',
            'mailto:a@b.c',
            'tel:1',
            '/a',
            '#b',
            'page.html',
            '',
        ]) {
            expect(isSafeHref(href)).toBe(true);
        }
    });

    it('refuses script and data URLs, however they are disguised', () => {
        for (const href of [
            'javascript:alert(1)',
            'JavaScript:alert(1)',
            ' java\tscript:alert(1)',
            'data:text/html,x',
            'vbscript:x',
            // A scheme followed by digits reads like a host and a port, but a browser runs it.
            'javascript:0/alert(1)',
            'javascript:1',
            'javascript:0?alert(1):0',
            'JAVASCRIPT:0#x',
        ]) {
            expect(isSafeHref(href)).toBe(false);
        }
    });

    it('refuses control characters and overlong links', () => {
        expect(isSafeHref('https://example.com/\u0000')).toBe(false);
        expect(isSafeHref('https://example.com/\u0085')).toBe(false);
        expect(isSafeHref(`https://example.com/${'a'.repeat(2048)}`)).toBe(false);
    });

    it('refuses what is not a string', () => {
        for (const href of [undefined, null, true, 1, {}, ['https://example.com']]) {
            expect(isSafeHref(href)).toBe(false);
        }
    });
});

describe('isSafeLinkHref', () => {
    it('accepts every listed scheme and a host with a port', () => {
        for (const href of [
            'ftp://files.example.com/a.zip',
            'sms:+41445520222',
            'slack://channel?team=T0&id=C0',
            'msteams://teams.microsoft.com/l/chat/0/0?users=ana@example.com',
            'whatsapp://send?text=hi',
            'zoommtg://zoom.us/join?confno=1',
            'example.com:8080/page',
            'localhost:3000',
            '10.0.0.1:8080?q=1',
            '[::1]:8080/',
        ]) {
            expect(isSafeLinkHref(href)).toBe(true);
        }
    });

    it('refuses the script and data addresses, however they are disguised', () => {
        for (const href of [
            'javascript:0/alert(1)',
            'JaVaScRiPt:alert(1)',
            'java\tscript:alert(1)',
            'data:text/html,x',
            'vbscript:x',
            'file:///etc/passwd',
            'unknown:thing',
            'example.com:8080@evil.test',
        ]) {
            expect(isSafeLinkHref(href)).toBe(false);
        }
    });

    it('refuses what isSafeHref refuses for a control character, length or type', () => {
        expect(isSafeLinkHref('https://example.com/\u0000')).toBe(false);
        expect(isSafeLinkHref(`https://example.com/${'a'.repeat(2048)}`)).toBe(false);
        expect(isSafeLinkHref(undefined)).toBe(false);
    });

    it('still refuses the new schemes and host with a port in isSafeHref, which images and mentions use', () => {
        expect(isSafeHref('ftp://x.example')).toBe(false);
        expect(isSafeHref('slack://x')).toBe(false);
        expect(isSafeHref('example.com:8080/a')).toBe(false);
    });

    it('should read a dotted name as a host only when a port follows', () => {
        expect(isSafeLinkHref('com.vendor.app:open')).toBe(false);
        expect(isSafeLinkHref('com.vendor.app:1x')).toBe(false);
        expect(isSafeLinkHref('com.vendor.app:123456')).toBe(false);
        expect(isSafeLinkHref('com.vendor.app:')).toBe(false);

        expect(isSafeLinkHref('com.vendor.app:12345')).toBe(true);
        expect(isSafeLinkHref('com.vendor.app:1#top')).toBe(true);
    });
});

describe('LINK_SCHEMES', () => {
    it('holds exactly the listed link schemes', () => {
        expect([...LINK_SCHEMES]).toEqual([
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
    });
});

describe('autolinks while typing and pasted addresses', () => {
    it('accept no ftp or slack address', () => {
        expect(LINKABLE_ADDRESS.test('ftp://x.example')).toBe(false);
        expect(LINKABLE_ADDRESS.test('slack://x')).toBe(false);
        expect(isLinkablePaste('ftp://x.example')).toBe(false);
        expect(isLinkablePaste('slack://x')).toBe(false);
    });
});
