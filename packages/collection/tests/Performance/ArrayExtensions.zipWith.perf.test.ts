import { describe, expect, it } from 'vitest';
import lodash from 'lodash';
import * as toolkit from 'es-toolkit';
import * as remeda from 'remeda';
import * as ramda from 'ramda';
import { zipWith } from '@Collection/Array/extensions';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';
import { race } from './support/race';

const SIZES = [10, 1_000, 100_000];

describe('zipWith should be no slower than the libraries, function against functions, wrapper against wrappers', () => {
    it.each(SIZES)(
        'when the array has %i items',
        async (size) => {
            const array = Array.from({ length: size }, (_item, index) => index);
            const other = array.map((value) => -value);
            const add = (left: number, right: number): number => left + right;

            const lags = await race(`zipWith a sum, ${size}`, {
                functions: {
                    jext: () => zipWith(array, (left, right) => (left ?? 0) + (right ?? 0), other),
                    lodash: () => lodash.zipWith(array, other, add),
                    toolkit: () => toolkit.zipWith(array, other, add),
                    remeda: () => remeda.zipWith(array, other, add),
                    ramda: () => ramda.zipWith(add, array, other),
                },
                wrappers: {
                    jext: () =>
                        ArrayExtensions.of<number>(array)
                            .zipWith((left, right) => (left ?? 0) + (right ?? 0), other)
                            .get(),
                    lodash: () => lodash(array).zipWith(other, add).value(),
                    remeda: () => remeda.pipe(array, remeda.zipWith(other, add)),
                    ramda: () => ramda.pipe(ramda.zipWith(add, array))(other),
                },
            });

            expect(lags).toEqual([]);
        },
        120_000
    );
});
