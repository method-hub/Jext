import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import Http from '@Http/Http';
import Kit from '@Http/Root/Kit';
import TextParser from '@Http/Parsers/TextParser';
import { hooks } from '@metapraxis/jext-http/hooks';

describe('Http.extend should leave the hooks of the parent client as they were', () => {
    beforeEach(() => {
        vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('ok'));
    });

    it('when a child client adds a hook', async () => {
        const child = vi.fn();
        const parent = new Http(new Kit([{ decoder: new TextParser(), rank: 0 }], [hooks]));

        parent.extend({ hooks: { beforeRequest: [child] } });

        await parent.get<string>('https://api.example.com/users');

        expect(child).not.toHaveBeenCalled();
    });

    afterEach(() => vi.restoreAllMocks());
});
