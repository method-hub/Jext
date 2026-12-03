import { describe, expect, it } from 'vitest';
import Abort from '@Http/Delivery/Abort';

describe('Abort.reason should give an AbortError', () => {
    it.each([
        { name: 'a string reason', signal: AbortSignal.abort('stopped') },
        { name: 'no signal', signal: null },
    ])('when there is $name', ({ signal }) => {
        const reason = Abort.reason(signal);

        expect(reason).toHaveProperty('name', 'AbortError');
    });
});
