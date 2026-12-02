import { describe, expect, it, vi } from 'vitest';

describe('Imports should load every wrapper', () => {
    it('when wrapAny is the first module imported', async () => {
        vi.resetModules();

        const wrapAny = (await import('@Collection/Abstracts/wrapAny')).default;

        expect(typeof wrapAny([1])).toEqual('object');
    });
});
