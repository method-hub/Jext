import { describe, expect, it } from 'vitest';
import lodash from 'lodash';
import * as toolkit from 'es-toolkit';
import * as remeda from 'remeda';
import * as ramda from 'ramda';
import { unique } from '@Collection/Array/extensions';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';
import { race } from './support/race';

const SIZES = [10, 1_000, 100_000];

describe('unique should be no slower than the libraries, function against functions, wrapper against wrappers', () => {
    it.each(SIZES)(
        'when the array has %i items',
        async (size) => {
            const array = Array.from({ length: size }, (_item, index) => index % Math.ceil(size / 2));

            const lags = await race(`unique, ${size}`, {
                functions: {
                    jext: () => unique(array),
                    lodash: () => lodash.uniq(array),
                    toolkit: () => toolkit.uniq(array),
                    remeda: () => remeda.unique(array),
                    ramda: () => ramda.uniq(array),
                },
                wrappers: {
                    jext: () => ArrayExtensions.of<number>(array).unique().get(),
                    lodash: () => lodash(array).uniq().value(),
                    remeda: () => remeda.pipe(array, remeda.unique()),
                    ramda: () => ramda.pipe(ramda.uniq<number>)(array),
                },
            });

            expect(lags).toEqual([]);
        },
        120_000
    );
});
