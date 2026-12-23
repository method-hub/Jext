import { describe, expect, expectTypeOf, it } from 'vitest';
import Http from '@Http/Http';
import Kit from '@Http/Root/Kit';
import TextParser from '@Http/Parsers/TextParser';
import type { BodyRequest } from '@Http/Contract/HttpRequest';

/**
 * The real check is the compiler: `npm run typecheck` fails on this file if delete() stops offering body().
 */
describe('Http.delete should return a BodyRequest', () => {
    it('when the chain sets a body', () => {
        const http = new Http(new Kit([{ decoder: new TextParser(), rank: 0 }]));

        const request = http.delete<string>('/a').body({ password: 'secret' }).headers({ 'X-Reason': 'cleanup' });

        expectTypeOf(request).toEqualTypeOf<BodyRequest<string>>();
        expect(typeof request.body).toBe('function');
    });
});
