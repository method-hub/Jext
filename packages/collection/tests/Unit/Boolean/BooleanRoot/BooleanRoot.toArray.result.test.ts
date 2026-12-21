import { describe, expect, it } from 'vitest';
import BooleanExtensions from '@Collection/Boolean/BooleanExtensions';

describe('BooleanRoot.toArray should put the boolean into an array', () => {
    it('when it is called', () => {
        const sut = BooleanExtensions.of(false);

        const result = sut.toArray();

        expect(result.get()).toEqual([false]);
    });
});
