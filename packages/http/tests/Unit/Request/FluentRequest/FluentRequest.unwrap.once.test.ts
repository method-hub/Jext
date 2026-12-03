import { describe, expect, it, vi } from 'vitest';
import FluentRequest from '@Http/Request/FluentRequest';
import type { Sender } from '@Http/Contract/Sender';

describe('FluentRequest.unwrap should not send the request again', () => {
    it('when the request was awaited before', async () => {
        const send = vi.fn().mockResolvedValue({ data: 'ok', error: null, response: new Response() });
        const request = new FluentRequest<string>({ send } as unknown as Sender, {
            method: 'GET',
            url: 'https://api.example.com/users',
            options: {},
        });

        await request;

        const data = await request.unwrap();

        expect(data).toBe('ok');
        expect(send).toHaveBeenCalledOnce();
    });
});
