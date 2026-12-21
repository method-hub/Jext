import { describe, expect, it } from 'vitest';
import * as ramda from 'ramda';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';
import { race } from './support/race';

const SIZES = [10, 1_000, 100_000];

describe('ArrayPrototype.with should be no slower than the libraries, wrapper against wrappers', () => {
    it.each(SIZES)(
        'when the array has %i items',
        async (size) => {
            const array = Array.from({ length: size }, (_item, index) => index);

            const lags = await race(`with the middle replaced, ${size}`, {
                wrappers: {
                    jext: () =>
                        ArrayExtensions.of<number>(array)
                            .with(size >> 1, -1)
                            .get(),
                    native: () => array.with(size >> 1, -1),
                    ramda: () => ramda.pipe(ramda.update(size >> 1, -1))(array),
                },
            });

            expect(lags).toEqual([]);
        },
        120_000
    );
});
