import { describe, expect, it } from 'vitest';
import type { StandardSchema } from '@Collection/Abstracts/StandardSchema';
import StringExtensions from '@Collection/String/StringExtensions';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

const Csv: StandardSchema<string, string[]> = {
    '~standard': { version: 1, vendor: 'test', validate: (value) => ({ value: String(value).split(',') }) },
};

describe('Pipeline.validate should wrap the output of the schema by its type', () => {
    it('when the schema transforms a string into an array', () => {
        const sut = StringExtensions.of('a,b');

        const result = sut.validate(Csv);

        expect(result).toBeInstanceOf(ArrayExtensions);
        expect(result.get()).toEqual(['a', 'b']);
    });
});
