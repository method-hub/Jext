import { describe, expect, it } from 'vitest';
import SameOrigin from '@Http/Request/SameOrigin';

describe('SameOrigin.foreign should find every absolute URL foreign outside a browser', () => {
    it('when the client has a relative base', () => {
        const foreign = SameOrigin.foreign('/api', 'https://api.example.com/users');

        expect(foreign).toBe(true);
    });
});
