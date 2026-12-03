import { describe, expect, it } from 'vitest';
import NumberExtensions from '@Collection/Number/NumberExtensions';
import type { StandardSchema } from '@Collection/Abstracts/StandardSchema';

describe('Pipeline.validate should not run the schema', () => {
    it('when the chain has already failed', () => {
        const seen: unknown[] = [];
        const Spy: StandardSchema<unknown, number> = {
            '~standard': { version: 1, vendor: 'test', validate: (value) => ({ value: Number(seen.push(value)) }) },
        };
        const failed = NumberExtensions.of(1).assert(() => false, 'no');

        const result = failed.validate(Spy);

        expect(seen).toEqual([]);
        expect(() => result.get()).toThrow('no');
    });
});
