import { describe, expect, it } from 'vitest';
import lodash from 'lodash';
import * as remeda from 'remeda';
import * as ramda from 'ramda';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';
import { race } from './support/race';

const SIZES = [10, 1_000, 100_000];

describe('ArrayPrototype.findIndex should be no slower than the libraries, wrapper against wrappers', () => {
    it.each(SIZES)(
        'when the array has %i items',
        async (size) => {
            const array = Array.from({ length: size }, (_item, index) => index);
            const isLast = (value: number): boolean => value === size - 1;

            const lags = await race(`findIndex of the last value, ${size}`, {
                wrappers: {
                    jext: () => ArrayExtensions.of<number>(array).findIndex(isLast),
                    native: () => array.findIndex(isLast),
                    lodash: () => lodash(array).findIndex(isLast),
                    remeda: () => remeda.pipe(array, remeda.findIndex(isLast)),
                    ramda: () => ramda.pipe(ramda.findIndex(isLast))(array),
                },
            });

            expect(lags).toEqual([]);
        },
        120_000
    );
});
