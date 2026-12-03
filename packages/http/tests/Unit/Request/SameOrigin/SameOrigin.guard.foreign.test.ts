import { describe, expect, it } from 'vitest';
import SameOrigin from '@Http/Request/SameOrigin';

describe('SameOrigin.guard should throw an HttpError with status 0', () => {
    it('when the URL leads to another origin than the base', () => {
        const guard = (): void => SameOrigin.guard('https://api.example.com/v2', 'https://evil.example.com/users');

        expect(guard).toThrow(
            expect.objectContaining({
                name: 'HttpError',
                status: 0,
                message:
                    'The URL https://evil.example.com/users leads to another origin than baseUrl, and sameOrigin is on: it was not sent',
            })
        );
    });
});
