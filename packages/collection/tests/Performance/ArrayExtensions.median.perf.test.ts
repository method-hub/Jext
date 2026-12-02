import { describe, expect, it } from 'vitest';
import * as toolkit from 'es-toolkit';
import * as remeda from 'remeda';
import * as ramda from 'ramda';
import { median } from '@Collection/Array/extensions';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';
import { race } from './support/race';

const SIZES = [10, 1_000, 100_000];

describe('median should be no slower than the libraries, function against functions, wrapper against wrappers', () => {
    it.each(SIZES)(
        'when the array has %i items',
        async (size) => {
            const array = Array.from({ length: size }, (_item, index) => (index * 7919) % size);

            const lags = await race(`median, ${size}`, {
                functions: {
                    jext: () => median(array),
                    toolkit: () => toolkit.median(array),
                    remeda: () => remeda.median(array),
                    ramda: () => ramda.median(array),
                },
                wrappers: {
                    jext: () => ArrayExtensions.of<number>(array).median(),
                    remeda: () => remeda.pipe(array, remeda.median()),
                    ramda: () => ramda.pipe(ramda.median)(array),
                },
            });

            expect(lags).toEqual([]);
        },
        120_000
    );
});
