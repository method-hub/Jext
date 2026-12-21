import { describe, expect, it } from 'vitest';
import Kit from '@Http/Root/Kit';
import { auth } from '@metapraxis/jext-http/auth';
import { paginate } from '@metapraxis/jext-http/paginate';
import type { Extension } from '@Http/Contract/Extension';

describe('Kit.part should give the part of the installed plugin', () => {
    it.each([
        ['authorize', auth],
        ['paginate', paginate],
    ] as const)('when a plugin adds %s', (key, plugin) => {
        const kit = new Kit([], [plugin]);

        const part = kit.part(key, key);

        expect(part).toBe((plugin as Extension)[key]);
    });
});
