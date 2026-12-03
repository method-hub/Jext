import { describe, expect, it, vi } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('Pipeline.assert should make the next methods skip their work', () => {
    it('when the check does not pass', () => {
        const sut = ArrayExtensions.of<number>([]);
        const callback = vi.fn((n: number) => n * 2);

        const result = sut
            .assert(() => false, 'stop')
            .map(callback)
            .filter(Boolean);

        expect(() => result.get()).toThrow('stop');
        expect(callback).not.toHaveBeenCalled();
    });
});
