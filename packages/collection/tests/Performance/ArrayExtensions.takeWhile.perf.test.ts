import { describe, expect, it } from 'vitest';
import lodash from 'lodash';
import * as toolkit from 'es-toolkit';
import * as remeda from 'remeda';
import * as ramda from 'ramda';
import { takeWhile } from '@Collection/Array/extensions';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';
import { race } from './support/race';

const SIZES = [10, 1_000, 100_000];

describe('takeWhile should be no slower than the libraries, function against functions, wrapper against wrappers', () => {
    it.each(SIZES)(
        'when the array has %i items',
        async (size) => {
            const array = Array.from({ length: size }, (_item, index) => index);
            const half = Math.floor(size / 2);

            const lags = await race(`takeWhile below half, ${size}`, {
                functions: {
                    jext: () => takeWhile(array, (value) => value < half),
                    lodash: () => lodash.takeWhile(array, (value) => value < half),
                    toolkit: () => toolkit.takeWhile(array, (value) => value < half),
                    remeda: () => remeda.takeWhile(array, (value) => value < half),
                    ramda: () => ramda.takeWhile((value: number) => value < half, array),
                },
                wrappers: {
                    jext: () =>
                        ArrayExtensions.of<number>(array)
                            .takeWhile((value) => value < half)
                            .get(),
                    lodash: () =>
                        lodash(array)
                            .takeWhile((value) => value < half)
                            .value(),
                    remeda: () =>
                        remeda.pipe(
                            array,
                            remeda.takeWhile((value) => value < half)
                        ),
                    ramda: () => ramda.pipe(ramda.takeWhile((value: number) => value < half))(array),
                },
            });

            expect(lags).toEqual([]);
        },
        120_000
    );
});
