import { describe, expect, it } from 'vitest';
import Delivery from '@Http/Delivery/Delivery';
import type { Transport } from '@Http/Contract/Transport';

describe('Delivery.send should return the promise of the transport as it is, without a retry policy or a timer', () => {
    it('when neither a timeout nor retries are given', () => {
        const pending = Promise.resolve(new Response('ok'));
        const transport: Transport = { send: () => pending };

        const received = Delivery.send({ url: 'https://api.example.com/users', init: {} }, { retry: 0 }, transport);

        expect(received).toBe(pending);
    });
});
