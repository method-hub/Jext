import { describe, expectTypeOf, it } from 'vitest';
import { http } from '@metapraxis/jext-http';

describe('Http.get should type the response of a successful result', () => {
    it('when the error is checked first', () => {
        const check = async (): Promise<void> => {
            const result = await http.get<{ id: number }>('/api/users/1');

            if (result.error) {
                expectTypeOf(result.response).toEqualTypeOf<undefined>();
            } else {
                expectTypeOf(result.response).toEqualTypeOf<Response>();
            }
        };

        expectTypeOf(check).toBeFunction();
    });
});
