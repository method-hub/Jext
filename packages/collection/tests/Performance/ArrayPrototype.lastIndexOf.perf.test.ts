import { describe, expect, it } from 'vitest';
import lodash from 'lodash';
import * as ramda from 'ramda';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';
import { race } from './support/race';

const SIZES = [10, 1_000, 100_000];

describe('ArrayPrototype.lastIndexOf should be no slower than the libraries, wrapper against wrappers', () => {
    it.each(SIZES)(
        'when the array has %i items',
        async (size) => {
            const array = Array.from({ length: size }, (_item, index) => index);

            const lags = await race(`lastIndexOf the first value, ${size}`, {
                wrappers: {
                    jext: () => ArrayExtensions.of<number>(array).lastIndexOf(0),
                    native: () => array.lastIndexOf(0),
                    lodash: () => lodash(array).lastIndexOf(0),
                    ramda: () => ramda.pipe(ramda.lastIndexOf(0))(array),
                },
            });

            expect(lags).toEqual([]);
        },
        120_000
    );
});
