import { describe, expect, it } from 'vitest';
import SetExtensions from '@Collection/Set/SetExtensions';

describe('SetRoot.toJSON should give JSON.stringify the values as an array', () => {
    it('when the set has values', () => {
        const sut = SetExtensions.of(new Set([1, 2]));

        const result = JSON.stringify(sut);

        expect(result).toEqual('[1,2]');
    });
});
