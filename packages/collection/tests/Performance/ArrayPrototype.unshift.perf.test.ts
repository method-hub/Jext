import { describe, expect, it } from 'vitest';
import * as remeda from 'remeda';
import * as ramda from 'ramda';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';
import { race } from './support/race';

const SIZES = [10, 1_000, 100_000];

describe('ArrayPrototype.unshift should be no slower than the libraries, wrapper against wrappers', () => {
    it.each(SIZES)(
        'when the array has %i items',
        async (size) => {
            const array = Array.from({ length: size }, (_item, index) => index);

            const lags = await race(`unshift one value, ${size}`, {
                wrappers: {
                    jext: () => ArrayExtensions.of<number>(array).mutable().unshift(-1).get(),
                    'jext immutable': () => ArrayExtensions.of<number>(array).unshift(-1).get(),
                    native: () => [-1, ...array],
                    remeda: () => remeda.pipe([-1], remeda.concat(array)),
                    ramda: () => ramda.pipe(ramda.prepend(-1))(array),
                },
            });

            expect(lags).toEqual([]);
        },
        120_000
    );
});
