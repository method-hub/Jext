import { runInNewContext } from 'node:vm';
import { describe, expect, it } from 'vitest';
import HookRunner from '@Http/Delivery/HookRunner';

describe('HookRunner.response should pass the next hook what the promise of a hook resolves with', () => {
    it('when the promise comes from another realm', async () => {
        const replacement = new Response('second', { status: 201 });
        const statuses: number[] = [];
        const foreign = (): Promise<Response> =>
            runInNewContext('Promise.resolve(replacement)', { replacement }) as Promise<Response>;
        const runner = new HookRunner({
            afterResponse: [foreign, (response): undefined => void statuses.push(response.status)],
        });

        await runner.response(new Response('first'), { url: 'https://api.example.com/x', init: {} });

        expect(statuses).toEqual([201]);
    });
});
