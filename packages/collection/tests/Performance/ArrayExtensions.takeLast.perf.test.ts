import { describe, expect, it } from 'vitest';
import lodash from 'lodash';
import * as toolkit from 'es-toolkit';
import * as remeda from 'remeda';
import * as ramda from 'ramda';
import { takeLast } from '@Collection/Array/extensions';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';
import { race } from './support/race';

const SIZES = [10, 1_000, 100_000];

describe('takeLast should be no slower than the libraries, function against functions, wrapper against wrappers', () => {
    it.each(SIZES)(
        'when the array has %i items',
        async (size) => {
            const array = Array.from({ length: size }, (_item, index) => index);
            const half = Math.floor(size / 2);

            const lags = await race(`takeLast half, ${size}`, {
                functions: {
                    jext: () => takeLast(array, half),
                    lodash: () => lodash.takeRight(array, half),
                    toolkit: () => toolkit.takeRight(array, half),
                    remeda: () => remeda.takeLast(array, half),
                    ramda: () => ramda.takeLast(half, array),
                },
                wrappers: {
                    jext: () => ArrayExtensions.of<number>(array).takeLast(half).get(),
                    lodash: () => lodash(array).takeRight(half).value(),
                    remeda: () => remeda.pipe(array, remeda.takeLast(half)),
                    ramda: () => ramda.pipe((list: number[]) => ramda.takeLast(half, list))(array),
                },
            });

            expect(lags).toEqual([]);
        },
        120_000
    );
});
