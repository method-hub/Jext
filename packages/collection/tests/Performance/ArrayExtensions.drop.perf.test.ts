import { describe, expect, it } from 'vitest';
import lodash from 'lodash';
import * as toolkit from 'es-toolkit';
import * as remeda from 'remeda';
import * as ramda from 'ramda';
import { drop } from '@Collection/Array/extensions';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';
import { race } from './support/race';

const SIZES = [10, 1_000, 100_000];

describe('drop should be no slower than the libraries, function against functions, wrapper against wrappers', () => {
    it.each(SIZES)(
        'when the array has %i items',
        async (size) => {
            const array = Array.from({ length: size }, (_item, index) => index);
            const half = Math.floor(size / 2);

            const lags = await race(`drop half, ${size}`, {
                functions: {
                    jext: () => drop(array, half),
                    lodash: () => lodash.drop(array, half),
                    toolkit: () => toolkit.drop(array, half),
                    remeda: () => remeda.drop(array, half),
                    ramda: () => ramda.drop(half, array),
                },
                wrappers: {
                    jext: () => ArrayExtensions.of<number>(array).drop(half).get(),
                    lodash: () => lodash(array).drop(half).value(),
                    remeda: () => remeda.pipe(array, remeda.drop(half)),
                    ramda: () => ramda.pipe(ramda.drop<number>(half))(array),
                },
            });

            expect(lags).toEqual([]);
        },
        120_000
    );
});
