import { describe, expect, it } from 'vitest';
import lodash from 'lodash';
import * as ramda from 'ramda';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';
import { race } from './support/race';

const SIZES = [10, 1_000, 100_000];

describe('ArrayPrototype.some should be no slower than the libraries, wrapper against wrappers', () => {
    it.each(SIZES)(
        'when the array has %i items',
        async (size) => {
            const array = Array.from({ length: size }, (_item, index) => index);
            const negative = (value: number): boolean => value < 0;

            const lags = await race(`some negative, ${size}`, {
                wrappers: {
                    jext: () => ArrayExtensions.of<number>(array).some(negative),
                    native: () => array.some(negative),
                    lodash: () => lodash(array).some(negative),
                    ramda: () => ramda.pipe((list: number[]) => ramda.any(negative, list))(array),
                },
            });

            expect(lags).toEqual([]);
        },
        120_000
    );
});
