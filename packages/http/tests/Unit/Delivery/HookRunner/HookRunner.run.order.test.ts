import { describe, expect, it } from 'vitest';
import HookRunner from '@Http/Delivery/HookRunner';

describe('HookRunner.run should run the hooks of the older client first', () => {
    it('when two clients of extend() have hooks', async () => {
        const calls: string[] = [];
        const parent = {
            beforeRequest: [(): undefined => void calls.push('parent before')],
            afterResponse: [(): undefined => void calls.push('parent after')],
        };
        const child = {
            beforeRequest: [(): undefined => void calls.push('child before')],
            afterResponse: [(): undefined => void calls.push('child after')],
        };
        const send = (): Promise<Response> => {
            calls.push('send');

            return Promise.resolve(new Response('ok'));
        };

        await HookRunner.run([parent, child], { url: 'https://api.example.com/users', init: {} }, send);

        expect(calls).toEqual(['parent before', 'child before', 'send', 'parent after', 'child after']);
    });
});
