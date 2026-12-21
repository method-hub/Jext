import { describe, expect, it } from 'vitest';
import lodash from 'lodash';
import * as toolkit from 'es-toolkit';
import * as remeda from 'remeda';
import * as ramda from 'ramda';
import { tally } from '@Collection/Array/extensions';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';
import { race } from './support/race';

const SIZES = [10, 1_000, 100_000];

describe('tally should be no slower than the libraries, function against functions, wrapper against wrappers', () => {
    it.each(SIZES)(
        'when the array has %i items',
        async (size) => {
            const array = Array.from({ length: size }, (_item, index) => index % Math.ceil(size / 2));

            const lags = await race(
                `tally, ${size}`,
                {
                    functions: {
                        jext: () => tally(array),
                        lodash: () => lodash.countBy(array),
                        toolkit: () => toolkit.countBy(array, (value) => value),
                        remeda: () => remeda.countBy(array, (value) => value),
                        ramda: () => ramda.countBy((value: number) => value, array),
                    },
                    wrappers: {
                        jext: () => ArrayExtensions.of<number>(array).tally(),
                        lodash: () => lodash(array).countBy().value(),
                        remeda: () =>
                            remeda.pipe(
                                array,
                                remeda.countBy((value) => value)
                            ),
                        ramda: () => ramda.pipe(ramda.countBy((value: number) => value))(array),
                    },
                },
                {
                    normalize: (result: unknown): unknown =>
                        result instanceof Map ? Object.fromEntries(result as Map<PropertyKey, unknown>) : result,
                }
            );

            expect(lags).toEqual([]);
        },
        120_000
    );
});
