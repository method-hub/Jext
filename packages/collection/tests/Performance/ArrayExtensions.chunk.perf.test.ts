import { describe, expect, it } from 'vitest';
import lodash from 'lodash';
import * as toolkit from 'es-toolkit';
import * as remeda from 'remeda';
import * as ramda from 'ramda';
import { chunk } from '@Collection/Array/extensions';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';
import { race } from './support/race';

const SIZES = [10, 1_000, 100_000];

describe('chunk should be no slower than the libraries, function against functions, wrapper against wrappers', () => {
    it.each(SIZES)(
        'when the array has %i items',
        async (size) => {
            const array = Array.from({ length: size }, (_item, index) => index);

            const lags = await race(`chunk by 3, ${size}`, {
                functions: {
                    jext: () => chunk<number>(array, 3),
                    lodash: () => lodash.chunk(array, 3),
                    toolkit: () => toolkit.chunk(array, 3),
                    remeda: () => remeda.chunk(array, 3),
                    ramda: () => ramda.splitEvery(3, array),
                },
                wrappers: {
                    jext: () => ArrayExtensions.of<number>(array).chunk(3).get(),
                    lodash: () => lodash(array).chunk(3).value(),
                    remeda: () => remeda.pipe(array, remeda.chunk(3)),
                    ramda: () => ramda.pipe(ramda.splitEvery(3))(array),
                },
            });

            expect(lags).toEqual([]);
        },
        120_000
    );
});
