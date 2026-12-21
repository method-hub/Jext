import { describe, expect, it } from 'vitest';
import lodash from 'lodash';
import * as remeda from 'remeda';
import * as ramda from 'ramda';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';
import { race } from './support/race';

const SIZES = [10, 1_000, 100_000];

describe('ArrayPrototype.shift should be no slower than the libraries, wrapper against wrappers', () => {
    it.each(SIZES)(
        'when the array has %i items',
        async (size) => {
            const array = Array.from({ length: size }, (_item, index) => index);

            const lags = await race(`shift, ${size}`, {
                wrappers: {
                    jext: () => ArrayExtensions.of<number>(array).mutable().shift().get(),
                    'jext immutable': () => ArrayExtensions.of<number>(array).shift().get(),
                    native: () => array.slice(1),
                    lodash: () => lodash(array).tail().value(),
                    remeda: () => remeda.pipe(array, remeda.drop(1)),
                    ramda: () => ramda.pipe((list: number[]) => ramda.tail(list))(array),
                },
            });

            expect(lags).toEqual([]);
        },
        120_000
    );
});
