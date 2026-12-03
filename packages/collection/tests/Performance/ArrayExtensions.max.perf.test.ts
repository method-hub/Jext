import { describe, expect, it } from 'vitest';
import lodash from 'lodash';
import { max } from '@Collection/Array/extensions';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';
import { race } from './support/race';

const SIZES = [10, 1_000, 100_000];

describe('max should be no slower than the libraries, function against functions, wrapper against wrappers', () => {
    it.each(SIZES)(
        'when the array has %i items',
        async (size) => {
            const array = Array.from({ length: size }, (_item, index) => (index * 7919) % size);

            const lags = await race(`max, ${size}`, {
                functions: {
                    jext: () => max(array),
                    lodash: () => lodash.max(array),
                },
                wrappers: {
                    jext: () => ArrayExtensions.of<number>(array).max(),
                    lodash: () => lodash(array).max(),
                },
            });

            expect(lags).toEqual([]);
        },
        120_000
    );
});
