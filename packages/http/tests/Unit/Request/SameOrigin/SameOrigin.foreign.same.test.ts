import { describe, expect, it } from 'vitest';
import SameOrigin from '@Http/Request/SameOrigin';

describe('SameOrigin.foreign should let the URL go', () => {
    it.each([
        ['an absolute URL on the origin of the base', 'https://api.example.com/v1/users'],
        ['a relative URL', '/users'],
        ['the joined URL of a relative path', 'https://api.example.com/v2/users'],
    ])('when it is %s', (_name, url) => {
        const foreign = SameOrigin.foreign('https://api.example.com/v2', url);

        expect(foreign).toBe(false);
    });
});
