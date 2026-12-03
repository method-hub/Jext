import { describe, expectTypeOf, it } from 'vitest';
import type { DeliveryOptions } from '@Http/Contract/DeliveryOptions';
import type { ClientOptions } from '@Http/Contract/ClientOptions';

describe('Http.extend should know every delivery option of a client', () => {
    it('when the options are listed in the constructor of Http', () => {
        // The constructor of Http keeps the options of a client for send() only when one of these is set: a new
        // delivery option must be added there too, or a client would drop it silently
        type Listed = 'timeout' | 'retry' | 'cache' | 'dedupe' | 'queue';
        type Delivery = keyof DeliveryOptions | Extract<keyof ClientOptions, 'queue'>;

        expectTypeOf<Delivery>().toEqualTypeOf<Listed>();
    });
});
