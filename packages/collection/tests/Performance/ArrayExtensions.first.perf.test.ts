import { describe, expect, it } from 'vitest';
import lodash from 'lodash';
import * as toolkit from 'es-toolkit';
import * as remeda from 'remeda';
import * as ramda from 'ramda';
import { first } from '@Collection/Array/extensions';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';
import { race } from './support/race';

const SIZES = [10, 1_000, 100_000];

describe('first should be no slower than the libraries, function against functions, wrapper against wrappers', () => {
    it.each(SIZES)(
        'when the array has %i items',
        async (size) => {
            const array = Array.from({ length: size }, (_item, index) => index);

            const lags = await race(`first, ${size}`, {
                functions: {
                    jext: () => first(array),
                    lodash: () => lodash.head(array),
                    toolkit: () => toolkit.head(array),
                    remeda: () => remeda.first(array),
                    ramda: () => ramda.head(array),
                },
                wrappers: {
                    jext: () => ArrayExtensions.of<number>(array).first(),
                    lodash: () => lodash(array).head(),
                    remeda: () => remeda.pipe(array, remeda.first()),
                    ramda: () => ramda.pipe(ramda.head<number>)(array),
                },
            });

            expect(lags).toEqual([]);
        },
        120_000
    );
});
