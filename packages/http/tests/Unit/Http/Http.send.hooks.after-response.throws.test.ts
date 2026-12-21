import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import Http from '@Http/Http';
import Kit from '@Http/Root/Kit';
import TextParser from '@Http/Parsers/TextParser';
import { hooks } from '@metapraxis/jext-http/hooks';

describe('Http.send should return the HttpError of the hook with the response', () => {
    beforeEach(() => {
        vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('ok', { status: 200 }));
    });

    it('when the afterResponse hook throws', async () => {
        const http = new Http(new Kit([{ decoder: new TextParser(), rank: 0 }], [hooks])).extend({
            hooks: {
                afterResponse: [
                    () => {
                        throw new Error('log failed');
                    },
                ],
            },
        });

        const { data, error } = await http.get<string>('https://api.example.com/users');

        expect(data).toBeNull();
        expect(error).toMatchObject({ message: 'An afterResponse hook failed', status: 200 });
    });

    afterEach(() => vi.restoreAllMocks());
});
