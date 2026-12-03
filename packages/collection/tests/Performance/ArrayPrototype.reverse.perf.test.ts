import { describe, expect, it } from 'vitest';
import * as remeda from 'remeda';
import * as ramda from 'ramda';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';
import { race } from './support/race';

const SIZES = [10, 1_000, 100_000];

describe('ArrayPrototype.reverse should be no slower than the libraries, wrapper against wrappers', () => {
    it.each(SIZES)(
        'when the array has %i items',
        async (size) => {
            const array = Array.from({ length: size }, (_item, index) => index);

            const lags = await race(`reverse, ${size}`, {
                wrappers: {
                    jext: () => ArrayExtensions.of<number>(array).mutable().reverse().get(),
                    'jext immutable': () => ArrayExtensions.of<number>(array).reverse().get(),
                    native: () => array.slice().reverse(),
                    remeda: () => remeda.pipe(array, remeda.reverse()),
                    ramda: () => ramda.pipe(ramda.reverse<number>)(array),
                },
            });

            expect(lags).toEqual([]);
        },
        120_000
    );
});
