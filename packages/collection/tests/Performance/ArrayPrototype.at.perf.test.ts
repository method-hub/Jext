import { describe, expect, it } from 'vitest';
import lodash from 'lodash';
import * as ramda from 'ramda';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';
import { race } from './support/race';

const SIZES = [10, 1_000, 100_000];

describe('ArrayPrototype.at should be no slower than the libraries, wrapper against wrappers', () => {
    it.each(SIZES)(
        'when the array has %i items',
        async (size) => {
            const array = Array.from({ length: size }, (_item, index) => index);

            const lags = await race(`at the middle, ${size}`, {
                wrappers: {
                    jext: () => ArrayExtensions.of<number>(array).at(size >> 1),
                    native: () => array.at(size >> 1),
                    lodash: () => lodash(array).nth(size >> 1),
                    ramda: () => ramda.pipe(ramda.nth(size >> 1))(array),
                },
            });

            expect(lags).toEqual([]);
        },
        120_000
    );
});
