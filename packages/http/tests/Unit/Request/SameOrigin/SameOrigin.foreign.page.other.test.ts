// @vitest-environment jsdom-with-fetch

import { describe, expect, it } from 'vitest';
import SameOrigin from '@Http/Request/SameOrigin';

describe('SameOrigin.foreign should find another origin than the one of the page', () => {
    it('when the client has no base and the URL leads to another host', () => {
        const foreign = SameOrigin.foreign('', 'https://evil.example.com/users');

        expect(foreign).toBe(true);
    });
});
