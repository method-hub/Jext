import { describe, expect, it } from 'vitest';
import lodash from 'lodash';
import * as toolkit from 'es-toolkit';
import * as remeda from 'remeda';
import * as ramda from 'ramda';
import { partition } from '@Collection/Array/extensions';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';
import { race } from './support/race';

const SIZES = [10, 1_000, 100_000];

describe('partition should be no slower than the libraries, function against functions, wrapper against wrappers', () => {
    it.each(SIZES)(
        'when the array has %i items',
        async (size) => {
            const array = Array.from({ length: size }, (_item, index) => index);

            const lags = await race(`partition even, ${size}`, {
                functions: {
                    jext: () => partition(array, (value) => value % 2 === 0),
                    lodash: () => lodash.partition(array, (value) => value % 2 === 0),
                    toolkit: () => toolkit.partition(array, (value) => value % 2 === 0),
                    remeda: () => remeda.partition(array, (value) => value % 2 === 0),
                    ramda: () => ramda.partition((value: number) => value % 2 === 0, array),
                },
                wrappers: {
                    jext: () =>
                        ArrayExtensions.of<number>(array)
                            .partition((value) => value % 2 === 0)
                            .map((part) => part.get()),
                    lodash: () =>
                        lodash(array)
                            .partition((value) => value % 2 === 0)
                            .value(),
                    remeda: () =>
                        remeda.pipe(
                            array,
                            remeda.partition((value) => value % 2 === 0)
                        ),
                    ramda: () => ramda.pipe(ramda.partition((value: number) => value % 2 === 0))(array),
                },
            });

            expect(lags).toEqual([]);
        },
        120_000
    );
});
