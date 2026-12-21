import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import Retrying from '@Http/Delivery/Retrying';
import FetchTransport from '@Http/Transport/FetchTransport';

describe('Retrying.send should release the body of a response it repeats', () => {
    let failed: Response;

    beforeEach(() => {
        failed = new Response('busy', { status: 503 });
        vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(failed).mockResolvedValueOnce(new Response('ok'));
    });

    it('when a 503 response is retried', async () => {
        await Retrying.send(
            { url: 'https://api.example.com/users', init: {} },
            { limit: 1, delay: 0 },
            new FetchTransport()
        );

        expect(failed.bodyUsed).toBe(true);
    });

    afterEach(() => vi.restoreAllMocks());
});
