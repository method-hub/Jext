import { beforeEach, describe, expect, it, vi, type Mock } from 'vitest';
import FluentRequest from '@Http/Request/FluentRequest';
import type { Decoding } from '@Http/Contract/Decoding';
import type { Result } from '@Http/Contract/Result';
import type { Sender } from '@Http/Contract/Sender';

describe('FluentRequest should pass the same errorAs from options as from the chain method', () => {
    let send: Mock<(...args: [string, RequestInit, Decoding]) => Promise<Result<unknown>>>;

    beforeEach(() => {
        send = vi
            .fn<(...args: [string, RequestInit, Decoding]) => Promise<Result<unknown>>>()
            .mockResolvedValue({ data: null, error: null, response: new Response() });
    });

    it('when errorAs comes in the options object', async () => {
        const sender = { send } as unknown as Sender;
        const target = { method: 'GET', url: '/api/users' };

        await new FluentRequest<unknown>(sender, { ...target, options: { errorAs: 'json' } });
        await new FluentRequest<unknown>(sender, { ...target, options: {} }).errorAs('json');

        const [[, , fromOptions], [, , fromChain]] = send.mock.calls;

        expect(fromOptions).toEqual({ errorAs: 'json' });
        expect(fromChain).toEqual(fromOptions);
    });
});
