import { describe, expect, it, vi } from 'vitest';
import type { Sharing } from '@Http/Contract/Sharing';
import Kit from '@Http/Root/Kit';

describe('Kit.share should put the sharing of the last plugin in front of the earlier ones', () => {
    it('when two plugins add a sharing', () => {
        const first: Sharing = { share: () => Promise.resolve(new Response()), clear: () => {} };
        const second: Sharing = { share: () => Promise.resolve(new Response()), clear: () => {} };
        const makeSecond = vi.fn((_next: Sharing | null) => second);
        const kit = new Kit([]).with([
            { name: 'one', share: () => first },
            { name: 'two', share: makeSecond },
        ]);

        const sharing = kit.share();

        expect(sharing).toBe(second);
        expect(makeSecond).toHaveBeenCalledWith(first);
    });
});
