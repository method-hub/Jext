import { describe, expect, it } from 'vitest';
import Reconnection from '@Http/Delivery/Reconnection';

describe('Reconnection.headers should add Last-Event-ID', () => {
    it('when the stream has a last event id', () => {
        const reconnection = new Reconnection(1);

        reconnection.cursor.id = '7';

        const headers = new Headers(reconnection.headers({ Authorization: 'Bearer t' }));

        expect(headers.get('Last-Event-ID')).toBe('7');
        expect(headers.get('Authorization')).toBe('Bearer t');
    });
});
