import { describe, expect, it } from 'vitest';
import BooleanExtensions from '@Collection/Boolean/BooleanExtensions';

describe('BooleanExtensions.choose should return the value as it is', () => {
    it('when the value has no wrapper', () => {
        const sut = BooleanExtensions.of(true);

        const result = sut.choose(null, 'none');

        expect(result).toBeNull();
    });
});
