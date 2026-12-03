import { describe, expect, it } from 'vitest';
import lodash from 'lodash';
import * as toolkit from 'es-toolkit';
import * as remeda from 'remeda';
import * as ramda from 'ramda';
import { sum } from '@Collection/Array/extensions';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';
import { race } from './support/race';

const SIZES = [10, 1_000, 100_000];

describe('sum should be no slower than the libraries, function against functions, wrapper against wrappers', () => {
    it.each(SIZES)(
        'when the array has %i items',
        async (size) => {
            const array = Array.from({ length: size }, (_item, index) => index);

            const lags = await race(`sum, ${size}`, {
                functions: {
                    jext: () => sum(array),
                    lodash: () => lodash.sum(array),
                    toolkit: () => toolkit.sum(array),
                    remeda: () => remeda.sum(array),
                    ramda: () => ramda.sum(array),
                },
                wrappers: {
                    jext: () => ArrayExtensions.of<number>(array).sum(),
                    lodash: () => lodash(array).sum(),
                    remeda: () => remeda.pipe(array, remeda.sum()),
                    ramda: () => ramda.pipe(ramda.sum)(array),
                },
            });

            expect(lags).toEqual([]);
        },
        120_000
    );
});
