import { describe, expect, it } from 'vitest';
import NumberExtensions from '@Collection/Number/NumberExtensions';
import type { StandardSchema } from '@Collection/Abstracts/StandardSchema';

const Positive: StandardSchema<unknown, number> = {
    '~standard': {
        version: 1,
        vendor: 'test',
        validate: (value) =>
            typeof value === 'number' && value > 0
                ? { value }
                : { issues: [{ message: 'Expected a positive number', path: ['n'] }] },
    },
};

describe('Pipeline.validate should go on with the value the schema returns', () => {
    it('when the value passes', () => {
        const sut = NumberExtensions.of(5);

        const result = sut.validate(Positive);

        expect(result).toBeInstanceOf(NumberExtensions);
        expect(result.clamp(0, 3).get()).toBe(3);
    });
});
