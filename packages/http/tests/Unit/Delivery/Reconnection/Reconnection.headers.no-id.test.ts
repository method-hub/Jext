import { describe, expect, it } from 'vitest';
import Reconnection from '@Http/Delivery/Reconnection';

describe('Reconnection.headers should not add Last-Event-ID', () => {
    it('when the last event id is empty', () => {
        const reconnection = new Reconnection(1);

        reconnection.cursor.id = '';

        const headers = reconnection.headers({});

        expect(headers.has('Last-Event-ID')).toBe(false);
    });
});
