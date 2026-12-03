import { describe, expect, it } from 'vitest';
import lodash from 'lodash';
import * as toolkit from 'es-toolkit';
import * as remeda from 'remeda';
import * as ramda from 'ramda';
import { avg } from '@Collection/Array/extensions';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';
import { race } from './support/race';

const SIZES = [10, 1_000, 100_000];

describe('avg should be no slower than the libraries, function against functions, wrapper against wrappers', () => {
    it.each(SIZES)(
        'when the array has %i items',
        async (size) => {
            const array = Array.from({ length: size }, (_item, index) => index);

            const lags = await race(`avg, ${size}`, {
                functions: {
                    jext: () => avg(array),
                    lodash: () => lodash.mean(array),
                    toolkit: () => toolkit.mean(array),
                    remeda: () => remeda.mean(array),
                    ramda: () => ramda.mean(array),
                },
                wrappers: {
                    jext: () => ArrayExtensions.of<number>(array).avg(),
                    lodash: () => lodash(array).mean(),
                    remeda: () => remeda.pipe(array, remeda.mean()),
                    ramda: () => ramda.pipe(ramda.mean)(array),
                },
            });

            expect(lags).toEqual([]);
        },
        120_000
    );
});
