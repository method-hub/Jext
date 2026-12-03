import { describe, expect, it } from 'vitest';
import lodash from 'lodash';
import * as toolkit from 'es-toolkit';
import * as remeda from 'remeda';
import * as ramda from 'ramda';
import { dropLast } from '@Collection/Array/extensions';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';
import { race } from './support/race';

const SIZES = [10, 1_000, 100_000];

describe('dropLast should be no slower than the libraries, function against functions, wrapper against wrappers', () => {
    it.each(SIZES)(
        'when the array has %i items',
        async (size) => {
            const array = Array.from({ length: size }, (_item, index) => index);
            const half = Math.floor(size / 2);

            const lags = await race(`dropLast half, ${size}`, {
                functions: {
                    jext: () => dropLast(array, half),
                    lodash: () => lodash.dropRight(array, half),
                    toolkit: () => toolkit.dropRight(array, half),
                    remeda: () => remeda.dropLast(array, half),
                    ramda: () => ramda.dropLast(half, array),
                },
                wrappers: {
                    jext: () => ArrayExtensions.of<number>(array).dropLast(half).get(),
                    lodash: () => lodash(array).dropRight(half).value(),
                    remeda: () => remeda.pipe(array, remeda.dropLast(half)),
                    ramda: () => ramda.pipe(ramda.dropLast<number>(half))(array),
                },
            });

            expect(lags).toEqual([]);
        },
        120_000
    );
});
