import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import Http from '@Http/Http';
import Kit from '@Http/Root/Kit';
import TextParser from '@Http/Parsers/TextParser';
import { hooks } from '@metapraxis/jext-http/hooks';

describe('Http.extend should run the hooks of the parent client first', () => {
    beforeEach(() => {
        vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('ok'));
    });

    it('when both clients have a beforeRequest hook', async () => {
        const calls: string[] = [];
        const api = new Http(new Kit([{ decoder: new TextParser(), rank: 0 }], [hooks]))
            .extend({ hooks: { beforeRequest: [() => void calls.push('parent')] } })
            .extend({ hooks: { beforeRequest: [() => void calls.push('child')] } });

        await api.get<string>('https://api.example.com/users');

        expect(calls).toEqual(['parent', 'child']);
    });

    afterEach(() => vi.restoreAllMocks());
});
