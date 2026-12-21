import { describe, expect, it } from 'vitest';
import lodash from 'lodash';
import * as toolkit from 'es-toolkit';
import * as remeda from 'remeda';
import * as ramda from 'ramda';
import { dropWhile } from '@Collection/Array/extensions';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';
import { race } from './support/race';

const SIZES = [10, 1_000, 100_000];

describe('dropWhile should be no slower than the libraries, function against functions, wrapper against wrappers', () => {
    it.each(SIZES)(
        'when the array has %i items',
        async (size) => {
            const array = Array.from({ length: size }, (_item, index) => index);
            const half = Math.floor(size / 2);

            const lags = await race(`dropWhile below half, ${size}`, {
                functions: {
                    jext: () => dropWhile(array, (value) => value < half),
                    lodash: () => lodash.dropWhile(array, (value) => value < half),
                    toolkit: () => toolkit.dropWhile(array, (value) => value < half),
                    remeda: () => remeda.dropWhile(array, (value) => value < half),
                    ramda: () => ramda.dropWhile((value: number) => value < half, array),
                },
                wrappers: {
                    jext: () =>
                        ArrayExtensions.of<number>(array)
                            .dropWhile((value) => value < half)
                            .get(),
                    lodash: () =>
                        lodash(array)
                            .dropWhile((value) => value < half)
                            .value(),
                    remeda: () =>
                        remeda.pipe(
                            array,
                            remeda.dropWhile((value) => value < half)
                        ),
                    ramda: () => ramda.pipe(ramda.dropWhile((value: number) => value < half))(array),
                },
            });

            expect(lags).toEqual([]);
        },
        120_000
    );
});
