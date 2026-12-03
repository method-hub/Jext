import { describe, expect, it, vi } from 'vitest';

describe('Imports should load every wrapper', () => {
    it('when the array-buffer plugin is the first module imported', async () => {
        vi.resetModules();

        const { arrayBuffer } = await import('@metapraxis/jext-collection/array-buffer');

        expect(arrayBuffer.wrap(new ArrayBuffer(2)).toArray().get()).toEqual([0, 0]);
    });
});
