import { describe, expect, it } from 'vitest';
import lodash from 'lodash';
import * as toolkit from 'es-toolkit';
import * as remeda from 'remeda';
import * as ramda from 'ramda';
import { zip } from '@Collection/Array/extensions';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';
import { race } from './support/race';

const SIZES = [10, 1_000, 100_000];

describe('zip should be no slower than the libraries, function against functions, wrapper against wrappers', () => {
    it.each(SIZES)(
        'when the array has %i items',
        async (size) => {
            const array = Array.from({ length: size }, (_item, index) => index);
            const other = array.map((value) => -value);

            const lags = await race(`zip two arrays, ${size}`, {
                functions: {
                    jext: () => zip(array, other),
                    lodash: () => lodash.zip(array, other),
                    toolkit: () => toolkit.zip(array, other),
                    remeda: () => remeda.zip(array, other),
                    ramda: () => ramda.zip(array, other),
                },
                wrappers: {
                    jext: () => ArrayExtensions.of<number>(array).zip(other).get(),
                    lodash: () => lodash(array).zip(other).value(),
                    remeda: () => remeda.pipe(array, remeda.zip(other)),
                    ramda: () => ramda.pipe(ramda.zip(array))(other),
                },
            });

            expect(lags).toEqual([]);
        },
        120_000
    );
});
