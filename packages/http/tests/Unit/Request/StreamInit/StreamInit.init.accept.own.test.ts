import { describe, expect, it } from 'vitest';
import StreamInit from '@Http/Request/StreamInit';

describe('StreamInit.init should keep the Accept of the headers', () => {
    it('when the headers set Accept', () => {
        const init = StreamInit.init({ headers: { Accept: 'text/plain' } }, 'text/event-stream');

        expect(new Headers(init.headers).get('Accept')).toBe('text/plain');
    });
});
