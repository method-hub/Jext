import { describe, expect, it } from 'vitest';
import lodash from 'lodash';
import * as ramda from 'ramda';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';
import { race } from './support/race';

const SIZES = [10, 1_000, 100_000];

describe('ArrayPrototype.reduceRight should be no slower than the libraries, wrapper against wrappers', () => {
    it.each(SIZES)(
        'when the array has %i items',
        async (size) => {
            const array = Array.from({ length: size }, (_item, index) => index);
            const add = (total: number, value: number): number => total + value;

            const lags = await race(`reduceRight to a sum, ${size}`, {
                wrappers: {
                    jext: () => ArrayExtensions.of<number>(array).reduceRight(add, 0),
                    native: () => array.reduceRight(add, 0),
                    lodash: () => lodash(array).reduceRight(add, 0),
                    ramda: () =>
                        ramda.pipe(ramda.reduceRight((value: number, total: number) => add(total, value), 0))(array),
                },
            });

            expect(lags).toEqual([]);
        },
        120_000
    );
});
