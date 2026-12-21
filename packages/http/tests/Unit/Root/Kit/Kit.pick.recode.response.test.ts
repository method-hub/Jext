import { describe, expect, it, vi } from 'vitest';
import Kit from '@Http/Root/Kit';

describe('Kit.pick should not recode the raw response', () => {
    it('when the format is response', async () => {
        const recode = vi.fn((response: Response) => Promise.resolve(response));
        const kit = new Kit([]).with([{ name: 'charset', recode }]);
        const response = new Response('body', { headers: { 'Content-Type': 'text/plain; charset=koi8-r' } });

        const data = await kit.pick(response, 'response');

        expect(data).toBe(response);
        expect(recode).not.toHaveBeenCalled();
    });
});
