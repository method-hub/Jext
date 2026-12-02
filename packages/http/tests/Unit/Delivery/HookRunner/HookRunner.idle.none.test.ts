import { describe, expect, it } from 'vitest';
import HookRunner from '@Http/Delivery/HookRunner';
import type { Hooks } from '@Http/Contract/Hooks';

describe('HookRunner.idle should be true, so a request skips the hooks', () => {
    it.each<[string, Hooks]>([
        ['the hooks object is empty', {}],
        ['both lists are empty', { beforeRequest: [], afterResponse: [] }],
    ])('when %s', (_, hooks) => {
        const runner = new HookRunner(hooks);

        const idle = runner.idle();

        expect(idle).toBe(true);
    });
});
