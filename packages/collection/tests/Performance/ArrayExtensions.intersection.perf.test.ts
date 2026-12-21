import { describe, expect, it } from 'vitest';
import lodash from 'lodash';
import * as toolkit from 'es-toolkit';
import * as remeda from 'remeda';
import * as ramda from 'ramda';
import { intersection } from '@Collection/Array/extensions';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';
import { race } from './support/race';

const SIZES = [10, 1_000, 100_000];

describe('intersection should be no slower than the libraries, function against functions, wrapper against wrappers', () => {
    it.each(SIZES)(
        'when the array has %i items',
        async (size) => {
            const array = Array.from({ length: size }, (_item, index) => index);
            const even = array.filter((value) => value % 2 === 0);

            const lags = await race(`intersection with the even numbers, ${size}`, {
                functions: {
                    jext: () => intersection(array, even),
                    lodash: () => lodash.intersection(array, even),
                    toolkit: () => toolkit.intersection(array, even),
                    remeda: () => remeda.intersection(array, even),
                    ramda: () => ramda.intersection(array, even),
                },
                wrappers: {
                    jext: () => ArrayExtensions.of<number>(array).intersection(even).get(),
                    lodash: () => lodash(array).intersection(even).value(),
                    remeda: () => remeda.pipe(array, remeda.intersection(even)),
                    ramda: () => ramda.pipe(ramda.intersection(even))(array),
                },
            });

            expect(lags).toEqual([]);
        },
        120_000
    );
});
