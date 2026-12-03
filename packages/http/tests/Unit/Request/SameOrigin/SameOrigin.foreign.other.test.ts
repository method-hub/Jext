import { describe, expect, it } from 'vitest';
import SameOrigin from '@Http/Request/SameOrigin';

describe('SameOrigin.foreign should find another origin', () => {
    it.each([
        ['another host', 'https://evil.example.com/users'],
        ['another scheme', 'http://api.example.com/users'],
        ['another port', 'https://api.example.com:8443/users'],
        ['a protocol-relative URL to another host', '//evil.example.com/users'],
        ['a data URL', 'data:text/plain,hi'],
    ])('when the URL has %s', (_name, url) => {
        const foreign = SameOrigin.foreign('https://api.example.com/v2', url);

        expect(foreign).toBe(true);
    });
});
