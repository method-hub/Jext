import { describe, expect, it } from 'vitest';
import lodash from 'lodash';
import * as remeda from 'remeda';
import * as ramda from 'ramda';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';
import { race } from './support/race';

const SIZES = [10, 1_000, 100_000];

describe('ArrayPrototype.push should be no slower than the libraries, wrapper against wrappers', () => {
    it.each(SIZES)(
        'when the array has %i items',
        async (size) => {
            const array = Array.from({ length: size }, (_item, index) => index);

            const lags = await race(`push one value, ${size}`, {
                wrappers: {
                    jext: () => ArrayExtensions.of<number>(array).mutable().push(-1).get(),
                    'jext immutable': () => ArrayExtensions.of<number>(array).push(-1).get(),
                    native: () => [...array, -1],
                    lodash: () => lodash(array).concat(-1).value(),
                    remeda: () => remeda.pipe(array, remeda.concat([-1])),
                    ramda: () => ramda.pipe(ramda.append(-1))(array),
                },
            });

            expect(lags).toEqual([]);
        },
        120_000
    );
});
