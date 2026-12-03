import { beforeEach, describe, expect, it, vi, type Mock } from 'vitest';
import FluentRequest from '@Http/Request/FluentRequest';
import type { Result } from '@Http/Contract/Result';
import type { Sender } from '@Http/Contract/Sender';
import type { SendOptions } from '@Http/Contract/SendOptions';

describe('FluentRequest.headers should leave out a header set to undefined and hand the removal to the sender', () => {
    let send: Mock<(...args: [string, RequestInit, SendOptions]) => Promise<Result<string>>>;
    let request: FluentRequest<string>;

    beforeEach(() => {
        send = vi
            .fn<(...args: [string, RequestInit, SendOptions]) => Promise<Result<string>>>()
            .mockResolvedValue({ data: 'ok', error: null, response: new Response() });
        request = new FluentRequest<string>({ send } as unknown as Sender, {
            method: 'GET',
            url: 'https://api.example.com/users',
            options: {},
        });
    });

    it('when a header set earlier is set to undefined', async () => {
        // eslint-disable-next-line no-undefined -- undefined is the input under test
        await request.headers({ Authorization: 'Bearer secret', 'X-Trace': '1' }).headers({ Authorization: undefined });

        const [[, init, options]] = send.mock.calls;

        expect([...new Headers(init.headers)]).toEqual([['x-trace', '1']]);
        // eslint-disable-next-line no-undefined -- undefined is the input under test
        expect(options).toHaveProperty('headers', { authorization: undefined, 'x-trace': '1' });
    });
});
