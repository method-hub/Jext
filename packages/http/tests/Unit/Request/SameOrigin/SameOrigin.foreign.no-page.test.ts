import { describe, expect, it } from 'vitest';
import SameOrigin from '@Http/Request/SameOrigin';

describe('SameOrigin.foreign should find every absolute URL foreign outside a browser', () => {
    it('when the client has no base', () => {
        const foreign = SameOrigin.foreign('', 'https://api.example.com/users');

        expect(foreign).toBe(true);
    });
});
