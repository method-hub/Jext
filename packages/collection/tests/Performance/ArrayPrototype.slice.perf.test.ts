import { describe, expect, it } from 'vitest';
import lodash from 'lodash';
import * as ramda from 'ramda';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';
import { race } from './support/race';

const SIZES = [10, 1_000, 100_000];

describe('ArrayPrototype.slice should be no slower than the libraries, wrapper against wrappers', () => {
    it.each(SIZES)(
        'when the array has %i items',
        async (size) => {
            const array = Array.from({ length: size }, (_item, index) => index);
            const quarter = Math.floor(size / 4);

            const lags = await race(`slice the middle, ${size}`, {
                wrappers: {
                    jext: () => ArrayExtensions.of<number>(array).slice(quarter, -quarter).get(),
                    native: () => array.slice(quarter, -quarter),
                    lodash: () =>
                        lodash(array)
                            .slice(quarter, size - quarter)
                            .value(),
                    ramda: () => ramda.pipe(ramda.slice(quarter, size - quarter))(array),
                },
            });

            expect(lags).toEqual([]);
        },
        120_000
    );
});
