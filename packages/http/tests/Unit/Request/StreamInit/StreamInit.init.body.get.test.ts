import { describe, expect, it } from 'vitest';
import StreamInit from '@Http/Request/StreamInit';

describe('StreamInit.init should throw a TypeError', () => {
    it('when a GET stream has a body', () => {
        const build = () => StreamInit.init({ method: 'GET', body: { a: 1 } }, 'text/event-stream');

        expect(build).toThrow(TypeError);
    });
});
