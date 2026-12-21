import { describe, expect, it } from 'vitest';
import type { Outgoing } from '@Http/Contract/Hooks';
import HookRunner from '@Http/Delivery/HookRunner';

describe('HookRunner.run should run the hooks of every layer in order, each with what the one before returned', () => {
    it('when the layers mix hooks that return at once, async hooks and hooks that return nothing', async () => {
        const seen: string[] = [];
        const mark =
            (name: string) =>
            ({ url, init }: Outgoing): Outgoing => ({ url: `${url as string}/${name}`, init });
        const layers = [
            { beforeRequest: [mark('a'), (request: Outgoing) => Promise.resolve(mark('b')(request))] },
            {},
            { beforeRequest: [(): undefined => void seen.push('quiet'), mark('c')] },
        ];
        const send = (request: Outgoing): Promise<Response> => Promise.resolve(new Response(request.url as string));

        const response = await HookRunner.run(layers, { url: 'https://api.example.com', init: {} }, send);

        expect(await response.text()).toEqual('https://api.example.com/a/b/c');
        expect(seen).toEqual(['quiet']);
    });
});
