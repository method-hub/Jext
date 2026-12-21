import { describe, expect, it } from 'vitest';
import Kit from '@Http/Root/Kit';

describe('Kit.pick should give the response itself with its body not read', () => {
    it('when the format is response', async () => {
        const kit = new Kit([]);
        const response = new Response('{"id":1}', { headers: { 'Content-Type': 'application/json' } });

        const data = await kit.pick(response, 'response');

        expect(data).toBe(response);
        expect(response.bodyUsed).toBe(false);
    });
});
