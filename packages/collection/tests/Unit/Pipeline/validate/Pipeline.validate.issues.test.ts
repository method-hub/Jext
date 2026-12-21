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

describe('Pipeline.validate should fail the chain with a ValidationError', () => {
    it('when the value does not pass', () => {
        const sut = NumberExtensions.of(-1);

        const { error } = sut.validate(Positive).result();

        expect(error).toHaveProperty('name', 'ValidationError');
        expect(error).toHaveProperty('message', 'n: Expected a positive number');
        expect(error).toHaveProperty('issues', [{ message: 'Expected a positive number', path: ['n'] }]);
        expect(error).toHaveProperty('value', -1);
    });
});
