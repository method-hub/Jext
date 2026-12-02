import { describe, expect, it } from 'vitest';
import lodash from 'lodash';
import * as remeda from 'remeda';
import * as ramda from 'ramda';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';
import { race } from './support/race';

const SIZES = [10, 1_000, 100_000];

describe('ArrayPrototype.filter should be no slower than the libraries, wrapper against wrappers', () => {
    it.each(SIZES)(
        'when the array has %i items',
        async (size) => {
            const array = Array.from({ length: size }, (_item, index) => index);
            const big = (value: number): boolean => value > size / 2;

            const lags = await race(`filter over half, ${size}`, {
                wrappers: {
                    jext: () => ArrayExtensions.of<number>(array).filter(big).get(),
                    native: () => array.filter(big),
                    lodash: () => lodash(array).filter(big).value(),
                    remeda: () => remeda.pipe(array, remeda.filter(big)),
                    ramda: () => ramda.pipe(ramda.filter(big))(array),
                },
            });

            expect(lags).toEqual([]);
        },
        120_000
    );
});
