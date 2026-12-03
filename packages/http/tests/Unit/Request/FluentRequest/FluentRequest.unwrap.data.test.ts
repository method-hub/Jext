import { describe, expect, it, vi } from 'vitest';
import FluentRequest from '@Http/Request/FluentRequest';
import type { Sender } from '@Http/Contract/Sender';

describe('FluentRequest.unwrap should resolve with the data alone', () => {
    it('when the request succeeds', async () => {
        const send = vi.fn().mockResolvedValue({ data: { id: 1 }, error: null, response: new Response() });
        const request = new FluentRequest<{ id: number }>({ send } as unknown as Sender, {
            method: 'GET',
            url: 'https://api.example.com/users/1',
            options: {},
        });

        const data = await request.unwrap();

        expect(data).toEqual({ id: 1 });
        expect(send).toHaveBeenCalledOnce();
    });
});
