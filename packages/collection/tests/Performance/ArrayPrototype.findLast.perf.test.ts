import { describe, expect, it } from 'vitest';
import lodash from 'lodash';
import * as remeda from 'remeda';
import * as ramda from 'ramda';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';
import { race } from './support/race';

const SIZES = [10, 1_000, 100_000];

describe('ArrayPrototype.findLast should be no slower than the libraries, wrapper against wrappers', () => {
    it.each(SIZES)(
        'when the array has %i items',
        async (size) => {
            const array = Array.from({ length: size }, (_item, index) => index);
            const isFirst = (value: number): boolean => value === 0;

            const lags = await race(`findLast the first value, ${size}`, {
                wrappers: {
                    jext: () => ArrayExtensions.of<number>(array).findLast(isFirst),
                    native: () => array.findLast(isFirst),
                    lodash: () => lodash(array).findLast(isFirst),
                    remeda: () => remeda.pipe(array, remeda.findLast(isFirst)),
                    ramda: () => ramda.pipe(ramda.findLast(isFirst))(array),
                },
            });

            expect(lags).toEqual([]);
        },
        120_000
    );
});
