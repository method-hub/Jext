import { describe, expect, it } from 'vitest';
import lodash from 'lodash';
import * as remeda from 'remeda';
import * as ramda from 'ramda';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';
import { race } from './support/race';

const SIZES = [10, 1_000, 100_000];

describe('ArrayPrototype.sort should be no slower than the libraries, wrapper against wrappers', () => {
    it.each(SIZES)(
        'when the array has %i items',
        async (size) => {
            const array = Array.from({ length: size }, (_item, index) => (index * 7919) % size);
            const ascending = (left: number, right: number): number => left - right;

            const lags = await race(`sort numbers, ${size}`, {
                wrappers: {
                    jext: () => ArrayExtensions.of<number>(array).mutable().sort(ascending).get(),
                    'jext immutable': () => ArrayExtensions.of<number>(array).sort(ascending).get(),
                    native: () => array.slice().sort(ascending),
                    lodash: () => lodash(array).sortBy().value(),
                    remeda: () => remeda.pipe(array, remeda.sort(ascending)),
                    ramda: () => ramda.pipe(ramda.sort(ascending))(array),
                },
            });

            expect(lags).toEqual([]);
        },
        120_000
    );
});
