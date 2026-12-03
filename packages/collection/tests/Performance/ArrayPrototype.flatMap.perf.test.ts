import { describe, expect, it } from 'vitest';
import lodash from 'lodash';
import * as remeda from 'remeda';
import * as ramda from 'ramda';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';
import { race } from './support/race';

const SIZES = [10, 1_000, 100_000];

describe('ArrayPrototype.flatMap should be no slower than the libraries, wrapper against wrappers', () => {
    it.each(SIZES)(
        'when the array has %i items',
        async (size) => {
            const array = Array.from({ length: size }, (_item, index) => index);
            const pair = (value: number): number[] => [value, value];

            const lags = await race(`flatMap into pairs, ${size}`, {
                wrappers: {
                    jext: () => ArrayExtensions.of<number>(array).flatMap(pair).get(),
                    native: () => array.flatMap(pair),
                    lodash: () => lodash(array).flatMap(pair).value(),
                    remeda: () => remeda.pipe(array, remeda.flatMap(pair)),
                    ramda: () => ramda.pipe(ramda.chain(pair))(array),
                },
            });

            expect(lags).toEqual([]);
        },
        120_000
    );
});
