import { describe, expect, it } from 'vitest';
import StreamInit from '@Http/Request/StreamInit';

describe('StreamInit.init should set the Accept of the stream', () => {
    it('when the headers do not set Accept', () => {
        const init = StreamInit.init({}, 'text/event-stream');

        expect(new Headers(init.headers).get('Accept')).toBe('text/event-stream');
        expect(init.method).toBe('GET');
    });
});
