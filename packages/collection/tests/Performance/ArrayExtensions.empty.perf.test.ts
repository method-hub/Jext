import { describe, expect, it } from 'vitest';
import lodash from 'lodash';
import * as remeda from 'remeda';
import * as ramda from 'ramda';
import { empty } from '@Collection/Array/extensions';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';
import { race } from './support/race';

const SIZES = [10, 1_000, 100_000];

describe('empty should be no slower than the libraries, function against functions, wrapper against wrappers', () => {
    it.each(SIZES)(
        'when the array has %i items',
        async (size) => {
            const array = Array.from({ length: size }, (_item, index) => index);

            const lags = await race(`empty, ${size}`, {
                functions: {
                    jext: () => empty(array),
                    lodash: () => lodash.isEmpty(array),
                    remeda: () => remeda.isEmpty(array),
                    ramda: () => ramda.isEmpty(array),
                },
                wrappers: {
                    jext: () => ArrayExtensions.of<number>(array).empty(),
                    lodash: () => lodash(array).isEmpty(),
                    ramda: () => ramda.pipe(ramda.isEmpty)(array),
                },
            });

            expect(lags).toEqual([]);
        },
        120_000
    );
});
