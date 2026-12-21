import { describe, expect, it } from 'vitest';
import HookRunner from '@Http/Delivery/HookRunner';

describe('HookRunner.response should leave the body of the response readable', () => {
    it('when a hook returns nothing or the same response', async () => {
        const original = new Response('first');
        const runner = new HookRunner({ afterResponse: [(): undefined => {}, (response) => response] });

        const result = await runner.response(original, { url: 'https://api.example.com/x', init: {} });

        await expect(result.text()).resolves.toBe('first');
    });
});
