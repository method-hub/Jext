import { runInNewContext } from 'node:vm';
import { describe, expect, it } from 'vitest';
import type { Outgoing } from '@Http/Contract/Hooks';
import HookRunner from '@Http/Delivery/HookRunner';

describe('HookRunner.request should pass the next hook what the promise of a hook resolves with', () => {
    it('when the promise comes from another realm', async () => {
        const changed: Outgoing = { url: 'https://api.example.com/users', init: { method: 'POST' } };
        const foreign = (): Promise<Outgoing> =>
            runInNewContext('Promise.resolve(changed)', { changed }) as Promise<Outgoing>;
        const runner = new HookRunner({
            beforeRequest: [foreign, ({ url, init }) => ({ url: `${url as string}/1`, init })],
        });

        const result = await runner.request({ url: 'https://api.example.com/x', init: {} });

        expect(result).toEqual({ url: 'https://api.example.com/users/1', init: { method: 'POST' } });
    });
});
