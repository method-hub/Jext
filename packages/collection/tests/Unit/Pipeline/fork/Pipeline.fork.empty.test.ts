import { describe, expect, it } from 'vitest';
import NumberExtensions from '@Collection/Number/NumberExtensions';

describe('Pipeline.fork should give an empty object', () => {
    it('when there are no callbacks', () => {
        const sut = NumberExtensions.of(1);

        const result = sut.fork({});

        expect(result.get()).toEqual({});
    });
});
