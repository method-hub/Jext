import { describe, expect, it } from 'vitest';
import lodash from 'lodash';
import * as toolkit from 'es-toolkit';
import { inRange } from '@Collection/Number/extensions';
import NumberExtensions from '@Collection/Number/NumberExtensions';
import { race } from './support/race';

const SIZES = [10, 1_000, 100_000];

describe('NumberExtensions.inRange should be no slower than the libraries, function against functions, wrapper against wrappers', () => {
    it.each(SIZES)(
        'when %i numbers are checked',
        async (size) => {
            const middle = size / 2;
            const array = Array.from({ length: size }, (_item, index) => index - middle);

            const lags = await race(`inRange, ${size}`, {
                functions: {
                    jext: () => array.map((value) => inRange(value, 0, 100.5)),
                    lodash: () => array.map((value) => lodash.inRange(value, 0, 100.5)),
                    toolkit: () => array.map((value) => toolkit.inRange(value, 0, 100.5)),
                },
                wrappers: {
                    jext: () => array.map((value) => NumberExtensions.of(value).inRange(0, 100.5)),
                    lodash: () => array.map((value) => lodash(value).inRange(0, 100.5)),
                },
            });

            expect(lags).toEqual([]);
        },
        120_000
    );
});
