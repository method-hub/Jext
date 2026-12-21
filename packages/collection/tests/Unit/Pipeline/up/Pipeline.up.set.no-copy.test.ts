import { describe, expect, it } from 'vitest';
import SetExtensions from '@Collection/Set/SetExtensions';

describe('Pipeline.up should pass the set itself to every callback', () => {
    it('when a callback reads it', () => {
        const original = new Set([1]);
        const sut = SetExtensions.of<number>(original);

        const result = sut.up<ReadonlySet<number>>([(set) => set]);

        expect(result.get()[0]).toBe(original);
    });
});
