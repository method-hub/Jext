import { describe, expect, it } from 'vitest';
import NumberExtensions from '@Collection/Number/NumberExtensions';
import type { StandardSchema } from '@Collection/Abstracts/StandardSchema';

const Remote: StandardSchema<unknown, number> = {
    '~standard': { version: 1, vendor: 'test', validate: async (value) => Promise.resolve({ value: Number(value) }) },
};

describe('Pipeline.validate should fail the chain with a TypeError', () => {
    it('when the schema validates asynchronously', () => {
        const sut = NumberExtensions.of(1);

        const { error } = sut.validate(Remote).result();

        expect(error).toBeInstanceOf(TypeError);
    });
});
