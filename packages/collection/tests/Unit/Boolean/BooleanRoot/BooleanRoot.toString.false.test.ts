import { describe, expect, it } from 'vitest';
import BooleanExtensions from '@Collection/Boolean/BooleanExtensions';

describe('BooleanRoot.toString should write the boolean', () => {
    it('when the value is false', () => {
        const sut = BooleanExtensions.of(false);

        const result = sut.toString();

        expect(result).toEqual('false');
    });
});
