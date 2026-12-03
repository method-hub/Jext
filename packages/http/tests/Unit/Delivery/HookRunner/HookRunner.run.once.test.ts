import { describe, expect, it } from 'vitest';
import type { BeforeRequest, Outgoing } from '@Http/Contract/Hooks';
import HookRunner from '@Http/Delivery/HookRunner';

describe('HookRunner.run should join the hooks of a client once, at its first request', () => {
    it('when a hook is added to a layer after the first request', async () => {
        const calls: string[] = [];
        const before: BeforeRequest[] = [(): undefined => void calls.push('first')];
        const layers = [{ beforeRequest: before }];
        const send = (): Promise<Response> => Promise.resolve(new Response(null));
        const request: Outgoing = { url: 'https://api.example.com', init: {} };

        await HookRunner.run(layers, request, send);
        before.push((): undefined => void calls.push('late'));

        await HookRunner.run(layers, request, send);

        expect(calls).toEqual(['first', 'first']);
    });
});
