import { describe, expect, it } from 'vitest';
import lodash from 'lodash';
import * as toolkit from 'es-toolkit';
import * as remeda from 'remeda';
import * as ramda from 'ramda';
import { last } from '@Collection/Array/extensions';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';
import { race } from './support/race';

const SIZES = [10, 1_000, 100_000];

describe('last should be no slower than the libraries, function against functions, wrapper against wrappers', () => {
    it.each(SIZES)(
        'when the array has %i items',
        async (size) => {
            const array = Array.from({ length: size }, (_item, index) => index);

            const lags = await race(`last, ${size}`, {
                functions: {
                    jext: () => last(array),
                    lodash: () => lodash.last(array),
                    toolkit: () => toolkit.last(array),
                    remeda: () => remeda.last(array),
                    ramda: () => ramda.last(array),
                },
                wrappers: {
                    jext: () => ArrayExtensions.of<number>(array).last(),
                    lodash: () => lodash(array).last(),
                    remeda: () => remeda.pipe(array, remeda.last()),
                    ramda: () => ramda.pipe(ramda.last<number>)(array),
                },
            });

            expect(lags).toEqual([]);
        },
        120_000
    );
});
