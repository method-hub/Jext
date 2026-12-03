import { describe, expect, it } from 'vitest';
import Reconnection from '@Http/Delivery/Reconnection';

describe('Reconnection.allows should not allow a reconnect', () => {
    it('when the retry field asks to wait longer than a timer holds', () => {
        const reconnection = new Reconnection({ retries: 3, delay: 0 });

        reconnection.cursor.retry = 2_147_483_648;

        expect(reconnection.allows()).toBe(false);
    });
});
