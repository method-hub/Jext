import { describe, expect, it } from 'vitest';
import StreamInit from '@Http/Request/StreamInit';

describe('StreamInit.headers should keep a header set to undefined as removed', () => {
    it('when the added headers remove a name of the current ones', () => {
        // eslint-disable-next-line no-undefined -- undefined is the input under test
        const merged = StreamInit.headers({ Authorization: 'Bearer a', 'X-Keep': '1' }, { authorization: undefined });

        // eslint-disable-next-line no-undefined -- undefined marks the removed header
        expect(merged).toStrictEqual({ authorization: undefined, 'x-keep': '1' });
    });
});
