import { describe, expect, it } from 'vitest';
import * as toolkit from 'es-toolkit';
import * as ramda from 'ramda';
import { windowed } from '@Collection/Array/extensions';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';
import { race } from './support/race';

const SIZES = [10, 1_000, 100_000];

describe('windowed should be no slower than the libraries, function against functions, wrapper against wrappers', () => {
    it.each(SIZES)(
        'when the array has %i items',
        async (size) => {
            const array = Array.from({ length: size }, (_item, index) => index);

            const lags = await race(`windowed by 2, ${size}`, {
                functions: {
                    jext: () => windowed(array, 2),
                    toolkit: () => toolkit.windowed(array, 2),
                    ramda: () => ramda.aperture(2, array),
                },
                wrappers: {
                    jext: () => ArrayExtensions.of<number>(array).windowed(2).get(),
                    ramda: () => ramda.pipe(ramda.aperture<number>(2))(array),
                },
            });

            expect(lags).toEqual([]);
        },
        120_000
    );
});
