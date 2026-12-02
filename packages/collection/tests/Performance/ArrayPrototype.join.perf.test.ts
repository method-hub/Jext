import { describe, expect, it } from 'vitest';
import lodash from 'lodash';
import * as remeda from 'remeda';
import * as ramda from 'ramda';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';
import { race } from './support/race';

const SIZES = [10, 1_000, 100_000];

describe('ArrayPrototype.join should be no slower than the libraries, wrapper against wrappers', () => {
    it.each(SIZES)(
        'when the array has %i items',
        async (size) => {
            const array = Array.from({ length: size }, (_item, index) => index);

            const lags = await race(`join with a comma, ${size}`, {
                wrappers: {
                    jext: () => ArrayExtensions.of<number>(array).join(','),
                    native: () => array.join(','),
                    lodash: () => lodash(array).join(','),
                    remeda: () => remeda.pipe(array, remeda.join(',')),
                    ramda: () => ramda.pipe(ramda.join(','))(array),
                },
            });

            expect(lags).toEqual([]);
        },
        120_000
    );
});
