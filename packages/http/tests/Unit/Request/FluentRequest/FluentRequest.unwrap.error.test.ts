import { describe, expect, it, vi } from 'vitest';
import FluentRequest from '@Http/Request/FluentRequest';
import HttpError from '@Http/Error/HttpError';
import type { Sender } from '@Http/Contract/Sender';

describe('FluentRequest.unwrap should reject with the error of the result', () => {
    it('when the request fails', async () => {
        const error = new HttpError('404 Not Found', { status: 404, response: null, data: null });
        const send = vi.fn().mockResolvedValue({ data: null, error });
        const request = new FluentRequest<{ id: number }>({ send } as unknown as Sender, {
            method: 'GET',
            url: 'https://api.example.com/users/1',
            options: {},
        });

        const unwrapped = request.unwrap();

        await expect(unwrapped).rejects.toBe(error);
    });
});
