import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('Value.toJSON should give JSON.stringify the value', () => {
    it('when the wrapper is nested in an object', () => {
        const ids = ArrayExtensions.of([1, 2]);

        const result = JSON.stringify({ ids });

        expect(result).toEqual('{"ids":[1,2]}');
    });
});
