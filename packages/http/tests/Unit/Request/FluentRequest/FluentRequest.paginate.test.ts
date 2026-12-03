import { beforeEach, describe, expect, it, vi, type Mock } from 'vitest';
import FluentRequest from '@Http/Request/FluentRequest';
import type { Page, Pagination } from '@Http/Contract/Pagination';
import type { Result } from '@Http/Contract/Result';
import type { Sender } from '@Http/Contract/Sender';

describe('FluentRequest.paginate should hand the sender the request and its copy at the URL of a next page', () => {
    let send: Mock<(...args: [string, RequestInit]) => Promise<Result<string>>>;
    let paginate: Mock<(page: Page<string, unknown>, options: Pagination<string>) => AsyncIterable<Result<string>>>;
    let request: FluentRequest<string>;

    beforeEach(() => {
        send = vi
            .fn<(...args: [string, RequestInit]) => Promise<Result<string>>>()
            .mockResolvedValue({ data: 'ok', error: null, response: new Response() });
        paginate = vi.fn<(page: Page<string, unknown>, options: Pagination<string>) => AsyncIterable<Result<string>>>();
        request = new FluentRequest<string>({ send, paginate } as unknown as Sender, {
            method: 'GET',
            url: 'https://api.example.com/users',
            options: { query: { page: 1 }, headers: { 'X-A': '1' } },
        });
    });

    it('when paginate is called with max', async () => {
        request.paginate({ max: 3 });

        const [[page, options]] = paginate.mock.calls;

        await page();
        await page('https://api.example.com/users?page=2');

        const [[first], [next, init]] = send.mock.calls;

        expect(options).toEqual({ max: 3 });
        expect(first).toBe('https://api.example.com/users?page=1');
        expect(next).toBe('https://api.example.com/users?page=2');
        expect(new Headers(init.headers).get('X-A')).toBe('1');
    });
});
