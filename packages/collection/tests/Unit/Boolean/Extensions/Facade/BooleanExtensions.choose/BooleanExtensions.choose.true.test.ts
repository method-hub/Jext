import { describe, expect, it } from 'vitest';
import BooleanExtensions from '@Collection/Boolean/BooleanExtensions';
import StringExtensions from '@Collection/String/StringExtensions';

describe('BooleanExtensions.choose should wrap the first value', () => {
    it('when the value is true', () => {
        const sut = BooleanExtensions.of(true);

        const result = sut.choose('admin', 'user');

        expect(result).toBeInstanceOf(StringExtensions);
        expect(result.get()).toEqual('admin');
    });
});
