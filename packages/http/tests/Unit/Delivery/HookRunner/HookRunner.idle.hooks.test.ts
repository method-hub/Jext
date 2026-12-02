import { describe, expect, it } from 'vitest';
import HookRunner from '@Http/Delivery/HookRunner';
import type { Hooks } from '@Http/Contract/Hooks';

describe('HookRunner.idle should be false, so a request runs the hooks', () => {
    it.each<[string, Hooks]>([
        ['there is only a beforeRequest hook', { beforeRequest: [(request) => request] }],
        ['there is only an afterResponse hook', { afterResponse: [(response) => response] }],
    ])('when %s', (_, hooks) => {
        const runner = new HookRunner(hooks);

        const idle = runner.idle();

        expect(idle).toBe(false);
    });
});
