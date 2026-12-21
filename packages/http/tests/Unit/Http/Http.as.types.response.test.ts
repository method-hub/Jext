import { describe, expectTypeOf, it } from 'vitest';
import { http } from '@metapraxis/jext-http';

describe('Http.as should type the data as a Response', () => {
    it('when the format is response on the core', () => {
        const request = http.get<{ id: number }>('/users/1').as('response');

        expectTypeOf(request).toHaveProperty('unwrap').returns.toEqualTypeOf<Promise<Response>>();
    });
});
