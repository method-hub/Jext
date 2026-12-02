import { afterEach, beforeEach, describe, expect, it, vi, type MockInstance } from 'vitest';
import type { Extension } from '@Http/Contract/Extension';
import Delivery from '@Http/Delivery/Delivery';
import { progress } from '@metapraxis/jext-http/progress';

/** The transport the progress plugin picks for a request. */
const pick = (progress as Extension).transport as NonNullable<Extension['transport']>;

describe('Delivery.send should fall back to fetch without calling the upload listener', () => {
    let fetch: MockInstance;

    beforeEach(() => {
        vi.stubGlobal('XMLHttpRequest', null);
        fetch = vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('ok'));
    });

    it('when XMLHttpRequest does not exist, as in Node', async () => {
        const upload = vi.fn();
        const options = { onUploadProgress: upload };

        await Delivery.send({ url: '/upload', init: { method: 'POST', body: 'x' } }, {}, pick('/upload', options));

        expect(fetch).toHaveBeenCalledTimes(1);
        expect(upload).not.toHaveBeenCalled();
    });

    afterEach(() => {
        vi.unstubAllGlobals();
        vi.restoreAllMocks();
    });
});
