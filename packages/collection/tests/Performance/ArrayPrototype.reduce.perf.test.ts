import { describe, expect, it } from 'vitest';
import lodash from 'lodash';
import * as remeda from 'remeda';
import * as ramda from 'ramda';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';
import { race } from './support/race';

const SIZES = [10, 1_000, 100_000];

describe('ArrayPrototype.reduce should be no slower than the libraries, wrapper against wrappers', () => {
    it.each(SIZES)(
        'when the array has %i items',
        async (size) => {
            const array = Array.from({ length: size }, (_item, index) => index);
            const add = (total: number, value: number): number => total + value;

            const lags = await race(`reduce to a sum, ${size}`, {
                wrappers: {
                    jext: () => ArrayExtensions.of<number>(array).reduce(add, 0),
                    native: () => array.reduce(add, 0),
                    lodash: () => lodash(array).reduce(add, 0),
                    remeda: () => remeda.pipe(array, remeda.reduce(add, 0)),
                    ramda: () => ramda.pipe(ramda.reduce(add, 0))(array),
                },
            });

            expect(lags).toEqual([]);
        },
        120_000
    );
});
