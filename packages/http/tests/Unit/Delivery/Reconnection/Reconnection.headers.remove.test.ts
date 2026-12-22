import { describe, expect, it } from 'vitest';
import Reconnection from '@Http/Delivery/Reconnection';

describe('Reconnection.headers should keep a header set to undefined as removed', () => {
    it('when the stream has a last event id', () => {
        const reconnection = new Reconnection(1);

        reconnection.cursor.id = '7';

        // eslint-disable-next-line no-undefined -- undefined is the input under test
        const headers = reconnection.headers({ Authorization: undefined });

        // eslint-disable-next-line no-undefined -- undefined marks the removed header
        expect(headers).toStrictEqual({ authorization: undefined, 'last-event-id': '7' });
    });
});
