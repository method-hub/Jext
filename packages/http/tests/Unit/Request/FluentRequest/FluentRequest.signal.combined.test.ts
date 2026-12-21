import { beforeEach, describe, expect, it, vi, type Mock } from 'vitest';
import FluentRequest from '@Http/Request/FluentRequest';
import type { Result } from '@Http/Contract/Result';
import type { Sender } from '@Http/Contract/Sender';

describe('FluentRequest.signal should keep the signal set earlier, so either one aborts the request', () => {
    let send: Mock<(...args: [string, RequestInit]) => Promise<Result<string>>>;
    let request: FluentRequest<string>;

    beforeEach(() => {
        send = vi
            .fn<(...args: [string, RequestInit]) => Promise<Result<string>>>()
            .mockResolvedValue({ data: 'ok', error: null, response: new Response() });
        request = new FluentRequest<string>({ send } as unknown as Sender, {
            method: 'GET',
            url: 'https://api.example.com/users',
            options: {},
        });
    });

    it('when a second signal is set and the first one aborts', async () => {
        const first = new AbortController();
        const second = new AbortController();

        await request.signal(first.signal).signal(second.signal);
        const [[, init]] = send.mock.calls;

        first.abort();

        expect(init.signal?.aborted).toBe(true);
        expect(second.signal.aborted).toBe(false);
    });
});
