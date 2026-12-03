import { describe, expect, it } from 'vitest';
import lodash from 'lodash';
import * as remeda from 'remeda';
import * as ramda from 'ramda';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';
import { race } from './support/race';

const SIZES = [10, 1_000, 100_000];

describe('A chain of map, push, sort and reverse should be no slower than the libraries, wrapper against wrappers', () => {
    it.each(SIZES)(
        'when the array has %i items',
        async (size) => {
            const array = Array.from({ length: size }, (_item, index) => (index * 7919) % size);
            const double = (value: number): number => value * 2;
            const ascending = (left: number, right: number): number => left - right;

            const lags = await race(`map → push → sort → reverse, ${size}`, {
                wrappers: {
                    jext: () =>
                        ArrayExtensions.of<number>(array)
                            .map(double)
                            .mutable()
                            .push(-1)
                            .sort(ascending)
                            .reverse()
                            .get(),
                    'jext immutable': () =>
                        ArrayExtensions.of<number>(array).map(double).push(-1).sort(ascending).reverse().get(),
                    native: () => array.map(double).concat(-1).sort(ascending).reverse(),
                    lodash: () => lodash.chain(array).map(double).concat(-1).sortBy().reverse().value(),
                    remeda: () =>
                        remeda.pipe(
                            array,
                            remeda.map(double),
                            remeda.concat([-1]),
                            remeda.sort(ascending),
                            remeda.reverse()
                        ),
                    ramda: () =>
                        ramda.pipe(
                            ramda.map(double),
                            ramda.append(-1),
                            ramda.sort(ascending),
                            ramda.reverse<number>
                        )(array),
                },
            });

            expect(lags).toEqual([]);
        },
        120_000
    );
});
