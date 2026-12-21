import { describe, expect, it } from 'vitest';
import SameOrigin from '@Http/Request/SameOrigin';

describe('SameOrigin.guard should let the URL go', () => {
    it('when the URL is on the origin of the base', () => {
        const guard = (): void => SameOrigin.guard('https://api.example.com/v2', 'https://api.example.com/v1/users');

        expect(guard).not.toThrow();
    });
});
