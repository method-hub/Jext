import { describe, expect, it } from 'vitest';
import BooleanExtensions from '@Collection/Boolean/BooleanExtensions';

describe('BooleanExtensions.and should call the second condition', () => {
    it('when the value is true', () => {
        const sut = BooleanExtensions.of(true);

        const result = sut.and(() => false);

        expect(result.get()).toEqual(false);
    });
});
