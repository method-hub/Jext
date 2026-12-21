import { describe, expect, it } from 'vitest';
import Inflight from '@Http/Delivery/Inflight';

describe('Inflight.clear should make the next request with the same key start a new one', () => {
    it('when a request with that key is in flight', async () => {
        const inflight = new Inflight();
        const answers: ((response: Response) => void)[] = [];
        const start = (): Promise<Response> => new Promise<Response>((resolve) => answers.push(resolve));
        const before = inflight.send('k', null, start);

        inflight.clear();

        const after = inflight.send('k', null, start);

        answers.forEach((answer, index) => answer(new Response(['old', 'new'][index])));
        expect(answers).toHaveLength(2);
        expect([await (await before).text(), await (await after).text()]).toEqual(['old', 'new']);
    });
});
