import { describe, expect, it } from 'vitest';
import lodash from 'lodash';
import * as remeda from 'remeda';
import * as ramda from 'ramda';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';
import { race } from './support/race';

/**
 * lodash `chain`, remeda `pipe` and ramda `transduce` are the lazy forms of those libraries; the eager jext chain is
 * shown for reference.
 */
const SIZES = [10, 1_000, 100_000, 1_000_000];

describe('ArrayLazy map, filter and take should be no slower than the lazy forms of the libraries', () => {
    it.each(SIZES)(
        'when the array has %i items',
        async (size) => {
            const array = Array.from({ length: size }, (_item, index) => index);
            const double = (item: number): number => item * 2;
            const third = (item: number): boolean => item % 3 === 0;
            const count = 100;
            const ramdaTransducer = ramda.compose(
                ramda.map(double) as never,
                ramda.filter(third) as never,
                ramda.take(count) as never
            ) as never;

            const lags = await race(
                `lazy map → filter → take(${count}), ${size}`,
                {
                    wrappers: {
                        jext: () =>
                            ArrayExtensions.of<number>(array).lazy().map(double).filter(third).take(count).get(),
                        'jext eager': () =>
                            ArrayExtensions.of<number>(array).map(double).filter(third).take(count).get(),
                        native: () => array.map(double).filter(third).slice(0, count),
                        lodash: () => lodash.chain(array).map(double).filter(third).take(count).value(),
                        remeda: () => remeda.pipe(array, remeda.map(double), remeda.filter(third), remeda.take(count)),
                        ramda: () =>
                            ramda.transduce(ramdaTransducer, ramda.flip(ramda.append) as never, [] as number[], array),
                    },
                },
                { time: size >= 1_000_000 ? 1_000 : 250 }
            );

            expect(lags).toEqual([]);
        },
        120_000
    );
});

describe('ArrayLazy map and filter should be no slower than the lazy forms of the libraries', () => {
    it.each(SIZES)(
        'when the whole array is read and it has %i items',
        async (size) => {
            const array = Array.from({ length: size }, (_item, index) => index);
            const double = (item: number): number => item * 2;
            const third = (item: number): boolean => item % 3 === 0;

            const lags = await race(
                `lazy map → filter, ${size}`,
                {
                    wrappers: {
                        jext: () => ArrayExtensions.of<number>(array).lazy().map(double).filter(third).get(),
                        'jext eager': () => ArrayExtensions.of<number>(array).map(double).filter(third).get(),
                        native: () => array.map(double).filter(third),
                        lodash: () => lodash.chain(array).map(double).filter(third).value(),
                        remeda: () => remeda.pipe(array, remeda.map(double), remeda.filter(third)),
                    },
                },
                { time: size >= 1_000_000 ? 1_000 : 250 }
            );

            expect(lags).toEqual([]);
        },
        120_000
    );
});
