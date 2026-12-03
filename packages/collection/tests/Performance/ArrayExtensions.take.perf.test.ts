import { describe, expect, it } from 'vitest';
import lodash from 'lodash';
import * as toolkit from 'es-toolkit';
import * as remeda from 'remeda';
import * as ramda from 'ramda';
import { take } from '@Collection/Array/extensions';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';
import { race } from './support/race';

const SIZES = [10, 1_000, 100_000];

describe('take should be no slower than the libraries, function against functions, wrapper against wrappers', () => {
    it.each(SIZES)(
        'when the array has %i items',
        async (size) => {
            const array = Array.from({ length: size }, (_item, index) => index);
            const half = Math.floor(size / 2);

            const lags = await race(`take half, ${size}`, {
                functions: {
                    jext: () => take(array, half),
                    lodash: () => lodash.take(array, half),
                    toolkit: () => toolkit.take(array, half),
                    remeda: () => remeda.take(array, half),
                    ramda: () => ramda.take(half, array),
                },
                wrappers: {
                    jext: () => ArrayExtensions.of<number>(array).take(half).get(),
                    lodash: () => lodash(array).take(half).value(),
                    remeda: () => remeda.pipe(array, remeda.take(half)),
                    ramda: () => ramda.pipe((list: number[]) => ramda.take(half, list))(array),
                },
            });

            expect(lags).toEqual([]);
        },
        120_000
    );
});
