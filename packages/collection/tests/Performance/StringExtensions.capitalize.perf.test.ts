import { describe, expect, it } from 'vitest';
import lodash from 'lodash';
import * as toolkit from 'es-toolkit';
import * as remeda from 'remeda';
import { capitalize } from '@Collection/String/extensions';
import StringExtensions from '@Collection/String/StringExtensions';
import { race } from './support/race';

const SIZES = [10, 1_000, 100_000];

describe('StringExtensions.capitalize should be no slower than the libraries, function against functions, wrapper against wrappers', () => {
    it.each(SIZES)(
        'when %i strings are capitalized',
        async (size) => {
            const array = Array.from({ length: size }, (_item, index) => `word ${index}`);

            const lags = await race(`capitalize, ${size}`, {
                functions: {
                    jext: () => array.map((text) => capitalize(text)),
                    lodash: () => array.map((text) => lodash.upperFirst(text)),
                    toolkit: () => array.map((text) => toolkit.upperFirst(text)),
                    remeda: () => array.map((text) => remeda.capitalize(text)),
                },
                wrappers: {
                    jext: () => array.map((text) => StringExtensions.of(text).capitalize().get()),
                    lodash: () => array.map((text) => lodash(text).upperFirst()),
                    remeda: () => array.map((text) => remeda.pipe(text, remeda.capitalize())),
                },
            });

            expect(lags).toEqual([]);
        },
        120_000
    );
});
