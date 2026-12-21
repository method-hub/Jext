// @vitest-environment jsdom-with-fetch

import { describe, expect, it } from 'vitest';
import SameOrigin from '@Http/Request/SameOrigin';

describe('SameOrigin.foreign should compare the URL with the origin of the page', () => {
    it.each([
        { name: 'there is no base and the URL is on the page origin', base: '', path: '/users', expected: false },
        {
            name: 'the base is relative and the URL is on the page origin',
            base: '/api',
            path: '/api/users',
            expected: false,
        },
    ])('when $name', ({ base, path, expected }) => {
        const foreign = SameOrigin.foreign(base, `${location.origin}${path}`);

        expect(foreign).toBe(expected);
    });
});
