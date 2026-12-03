import { describe, expect, it } from 'vitest';
import lodash from 'lodash';
import * as toolkit from 'es-toolkit';
import * as remeda from 'remeda';
import * as ramda from 'ramda';
import { clamp } from '@Collection/Number/extensions';
import NumberExtensions from '@Collection/Number/NumberExtensions';
import { race } from './support/race';

const SIZES = [10, 1_000, 100_000];

describe('NumberExtensions.clamp should be no slower than the libraries, function against functions, wrapper against wrappers', () => {
    it.each(SIZES)(
        'when %i numbers are clamped',
        async (size) => {
            const middle = size / 2;
            const array = Array.from({ length: size }, (_item, index) => index - middle);

            const lags = await race(`clamp, ${size}`, {
                functions: {
                    jext: () => array.map((value) => clamp(value, 0, 100)),
                    lodash: () => array.map((value) => lodash.clamp(value, 0, 100)),
                    toolkit: () => array.map((value) => toolkit.clamp(value, 0, 100)),
                    remeda: () => array.map((value) => remeda.clamp(value, { min: 0, max: 100 })),
                    ramda: () => array.map((value) => ramda.clamp(0, 100, value)),
                },
                wrappers: {
                    jext: () => array.map((value) => NumberExtensions.of(value).clamp(0, 100).get()),
                    lodash: () => array.map((value) => lodash(value).clamp(0, 100)),
                    remeda: () => array.map((value) => remeda.pipe(value, remeda.clamp({ min: 0, max: 100 }))),
                    ramda: () => array.map((value) => ramda.pipe(ramda.clamp(0, 100))(value)),
                },
            });

            expect(lags).toEqual([]);
        },
        120_000
    );
});
