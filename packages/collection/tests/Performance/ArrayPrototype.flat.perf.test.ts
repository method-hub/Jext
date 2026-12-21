import { describe, expect, it } from 'vitest';
import lodash from 'lodash';
import * as remeda from 'remeda';
import * as ramda from 'ramda';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';
import { race } from './support/race';

const SIZES = [10, 1_000, 100_000];

describe('ArrayPrototype.flat should be no slower than the libraries, wrapper against wrappers', () => {
    it.each(SIZES)(
        'when the array has %i items',
        async (size) => {
            const array = Array.from({ length: size }, (_item, index) => [index, index]);

            const lags = await race(`flat one level, ${size}`, {
                wrappers: {
                    jext: () => ArrayExtensions.of(array).flat().get(),
                    native: () => array.flat(),
                    lodash: () => lodash(array).flatten().value(),
                    remeda: () => remeda.pipe(array, remeda.flat()),
                    ramda: () => ramda.pipe(ramda.flatten<number[][]>)(array),
                },
            });

            expect(lags).toEqual([]);
        },
        120_000
    );
});
