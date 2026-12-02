import { describe, expect, it } from 'vitest';
import lodash from 'lodash';
import * as toolkit from 'es-toolkit';
import * as ramda from 'ramda';
import { union } from '@Collection/Array/extensions';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';
import { race } from './support/race';

const SIZES = [10, 1_000, 100_000];

describe('union should be no slower than the libraries, function against functions, wrapper against wrappers', () => {
    it.each(SIZES)(
        'when the array has %i items',
        async (size) => {
            const array = Array.from({ length: size }, (_item, index) => index);
            const other = array.map((value) => value + Math.floor(size / 2));

            const lags = await race(`union of two halves, ${size}`, {
                functions: {
                    jext: () => union(array, other),
                    lodash: () => lodash.union(array, other),
                    toolkit: () => toolkit.union(array, other),
                    ramda: () => ramda.union(array, other),
                },
                wrappers: {
                    jext: () => ArrayExtensions.of<number>(array).union(other).get(),
                    lodash: () => lodash(array).union(other).value(),
                    ramda: () => ramda.pipe(ramda.union(array))(other),
                },
            });

            expect(lags).toEqual([]);
        },
        120_000
    );
});
