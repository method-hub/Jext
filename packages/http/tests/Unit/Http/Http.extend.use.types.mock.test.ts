import { describe, expectTypeOf, it } from 'vitest';
import { http, type Http } from '@metapraxis/jext-http';
import { mock } from '@metapraxis/jext-http/mock';

describe('Http.extend should keep the features of the client with the mock plugin', () => {
    it('when the mock is installed on the core', () => {
        const api = http.extend({ use: [mock({ '/users': [] })] });

        expectTypeOf(api).toEqualTypeOf<Http>();
    });
});
