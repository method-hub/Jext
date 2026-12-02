import { describe, expect, it } from 'vitest';
import lodash from 'lodash';
import * as remeda from 'remeda';
import * as ramda from 'ramda';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';
import { race } from './support/race';

const SIZES = [10, 1_000, 100_000];

describe('ArrayPrototype.concat should be no slower than the libraries, wrapper against wrappers', () => {
    it.each(SIZES)(
        'when the array has %i items',
        async (size) => {
            const array = Array.from({ length: size }, (_item, index) => index);
            const other = array.slice();

            const lags = await race(`concat a copy, ${size}`, {
                wrappers: {
                    jext: () => ArrayExtensions.of<number>(array).concat(other).get(),
                    native: () => array.concat(other),
                    lodash: () => lodash(array).concat(other).value(),
                    remeda: () => remeda.pipe(array, remeda.concat(other)),
                    ramda: () => ramda.pipe(ramda.concat(array))(other),
                },
            });

            expect(lags).toEqual([]);
        },
        120_000
    );
});
