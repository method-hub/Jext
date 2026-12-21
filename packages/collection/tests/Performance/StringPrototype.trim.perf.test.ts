import { describe, expect, it } from 'vitest';
import lodash from 'lodash';
import * as ramda from 'ramda';
import StringExtensions from '@Collection/String/StringExtensions';
import { race } from './support/race';

const SIZES = [10, 1_000, 100_000];

describe('StringPrototype.trim should be no slower than the libraries, wrapper against wrappers', () => {
    it.each(SIZES)(
        'when %i strings are trimmed',
        async (size) => {
            const array = Array.from({ length: size }, (_item, index) => `  word ${index}  `);

            const lags = await race(`trim, ${size}`, {
                wrappers: {
                    jext: () => array.map((text) => StringExtensions.of(text).trim().get()),
                    native: () => array.map((text) => text.trim()),
                    lodash: () => array.map((text) => lodash(text).trim()),
                    ramda: () => array.map((text) => ramda.pipe(ramda.trim)(text)),
                },
            });

            expect(lags).toEqual([]);
        },
        120_000
    );
});
