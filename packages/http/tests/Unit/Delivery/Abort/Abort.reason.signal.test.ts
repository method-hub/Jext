import { describe, expect, it } from 'vitest';
import Abort from '@Http/Delivery/Abort';

describe('Abort.reason should give the reason of the signal', () => {
    it('when the signal was aborted with an error', () => {
        const controller = new AbortController();
        const cause = new Error('stopped');

        controller.abort(cause);

        const reason = Abort.reason(controller.signal);

        expect(reason).toBe(cause);
    });
});
