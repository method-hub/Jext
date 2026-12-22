import { describe, expect, it } from 'vitest';
import StreamInit from '@Http/Request/StreamInit';

describe('StreamInit.init should encode the body and use POST', () => {
    it('when the options have an object body and no method', () => {
        const init = StreamInit.init({ body: { a: 1 } }, 'application/x-ndjson');

        expect(init.method).toBe('POST');
        expect(init.body).toBe('{"a":1}');
        expect(new Headers(init.headers).get('Content-Type')).toContain('application/json');
    });
});
