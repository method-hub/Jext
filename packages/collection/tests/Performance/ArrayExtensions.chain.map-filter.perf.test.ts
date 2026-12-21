import { describe, expect, it } from 'vitest';
import lodash from 'lodash';
import * as remeda from 'remeda';
import * as ramda from 'ramda';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';
import { race } from './support/race';

const SIZES = [10, 1_000, 100_000];

describe('A chain of map and filter should be no slower than the libraries, wrapper against wrappers', () => {
    it.each(SIZES)(
        'when the array has %i items',
        async (size) => {
            const array = Array.from({ length: size }, (_item, index) => index);
            const double = (value: number): number => value * 2;
            const third = (value: number): boolean => value % 3 === 0;

            const lags = await race(`map → filter, ${size}`, {
                wrappers: {
                    jext: () => ArrayExtensions.of<number>(array).map(double).filter(third).get(),
                    native: () => array.map(double).filter(third),
                    lodash: () => lodash.chain(array).map(double).filter(third).value(),
                    remeda: () => remeda.pipe(array, remeda.map(double), remeda.filter(third)),
                    ramda: () => ramda.pipe(ramda.map(double), ramda.filter(third))(array),
                },
            });

            expect(lags).toEqual([]);
        },
        120_000
    );
});
