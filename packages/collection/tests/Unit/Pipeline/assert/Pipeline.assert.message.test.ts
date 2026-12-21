import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('Pipeline.assert should fail the chain with an Error of the message', () => {
    it('when the check does not pass', () => {
        const sut = ArrayExtensions.of<number>([]);

        const result = sut.assert((list) => list.length > 0, 'No ids');

        expect(() => result.get()).toThrow('No ids');
    });
});
