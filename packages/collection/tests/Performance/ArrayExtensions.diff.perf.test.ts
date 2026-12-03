import { describe, expect, it } from 'vitest';
import lodash from 'lodash';
import * as toolkit from 'es-toolkit';
import * as remeda from 'remeda';
import * as ramda from 'ramda';
import { diff } from '@Collection/Array/extensions';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';
import { race } from './support/race';

const SIZES = [10, 1_000, 100_000];

describe('diff should be no slower than the libraries, function against functions, wrapper against wrappers', () => {
    it.each(SIZES)(
        'when the array has %i items',
        async (size) => {
            const array = Array.from({ length: size }, (_item, index) => index);
            const even = array.filter((value) => value % 2 === 0);

            const lags = await race(`diff with the even numbers, ${size}`, {
                functions: {
                    jext: () => diff(array, even),
                    lodash: () => lodash.difference(array, even),
                    toolkit: () => toolkit.difference(array, even),
                    remeda: () => remeda.difference(array, even),
                    ramda: () => ramda.difference(array, even),
                },
                wrappers: {
                    jext: () => ArrayExtensions.of<number>(array).diff(even).get(),
                    lodash: () => lodash(array).difference(even).value(),
                    remeda: () => remeda.pipe(array, remeda.difference(even)),
                    ramda: () => ramda.pipe((list: number[]) => ramda.difference(list, even))(array),
                },
            });

            expect(lags).toEqual([]);
        },
        120_000
    );
});
