import { describe, expect, it } from 'vitest';
import lodash from 'lodash';
import * as toolkit from 'es-toolkit';
import * as ramda from 'ramda';
import { except } from '@Collection/Array/extensions';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';
import { race } from './support/race';

const SIZES = [10, 1_000, 100_000];

describe('except should be no slower than the libraries, function against functions, wrapper against wrappers', () => {
    it.each(SIZES)(
        'when the array has %i items',
        async (size) => {
            const array = Array.from({ length: size }, (_item, index) => index);

            const lags = await race(`except three values, ${size}`, {
                functions: {
                    jext: () => except(array, 1, 2, 3),
                    lodash: () => lodash.without(array, 1, 2, 3),
                    toolkit: () => toolkit.without(array, 1, 2, 3),
                    ramda: () => ramda.without([1, 2, 3], array),
                },
                wrappers: {
                    jext: () => ArrayExtensions.of<number>(array).except(1, 2, 3).get(),
                    lodash: () => lodash(array).without(1, 2, 3).value(),
                    ramda: () => ramda.pipe(ramda.without([1, 2, 3]))(array),
                },
            });

            expect(lags).toEqual([]);
        },
        120_000
    );
});
