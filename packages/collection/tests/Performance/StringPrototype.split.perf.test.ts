import { describe, expect, it } from 'vitest';
import lodash from 'lodash';
import * as remeda from 'remeda';
import * as ramda from 'ramda';
import StringExtensions from '@Collection/String/StringExtensions';
import { race } from './support/race';

const SIZES = [10, 1_000, 100_000];

describe('StringPrototype.split should be no slower than the libraries, wrapper against wrappers', () => {
    it.each(SIZES)(
        'when %i strings are split',
        async (size) => {
            const array = Array.from({ length: size }, (_item, index) => `a,b,${index}`);

            const lags = await race(`split, ${size}`, {
                wrappers: {
                    jext: () => array.map((text) => StringExtensions.of(text).split(',').get()),
                    native: () => array.map((text) => text.split(',')),
                    lodash: () => array.map((text) => lodash(text).split(',').value()),
                    remeda: () => array.map((text) => remeda.pipe(text, remeda.split(','))),
                    ramda: () => array.map((text) => ramda.pipe(ramda.split(','))(text)),
                },
            });

            expect(lags).toEqual([]);
        },
        120_000
    );
});
