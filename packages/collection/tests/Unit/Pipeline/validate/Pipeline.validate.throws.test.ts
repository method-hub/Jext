import { describe, expect, it } from 'vitest';
import NumberExtensions from '@Collection/Number/NumberExtensions';
import type { StandardSchema } from '@Collection/Abstracts/StandardSchema';

const Broken: StandardSchema<unknown, number> = {
    '~standard': {
        version: 1,
        vendor: 'test',
        validate: () => {
            throw new RangeError('broken schema');
        },
    },
};

describe('Pipeline.validate should fail the chain with what the schema throws', () => {
    it('when the schema throws', () => {
        const sut = NumberExtensions.of(1);

        const result = sut.validate(Broken);

        expect(() => result.get()).toThrow(RangeError);
    });
});
