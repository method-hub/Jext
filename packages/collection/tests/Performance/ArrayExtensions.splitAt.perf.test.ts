import { describe, expect, it } from 'vitest';
import * as remeda from 'remeda';
import * as ramda from 'ramda';
import { splitAt } from '@Collection/Array/extensions';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';
import { race } from './support/race';

const SIZES = [10, 1_000, 100_000];

describe('splitAt should be no slower than the libraries, function against functions, wrapper against wrappers', () => {
    it.each(SIZES)(
        'when the array has %i items',
        async (size) => {
            const array = Array.from({ length: size }, (_item, index) => index);
            const half = Math.floor(size / 2);

            const lags = await race(`splitAt half, ${size}`, {
                functions: {
                    jext: () => splitAt(array, half),
                    remeda: () => remeda.splitAt(array, half),
                    ramda: () => ramda.splitAt(half, array),
                },
                wrappers: {
                    jext: () =>
                        ArrayExtensions.of<number>(array)
                            .splitAt(half)
                            .map((part) => part.get()),
                    remeda: () => remeda.pipe(array, remeda.splitAt(half)),
                    ramda: () => ramda.pipe((list: number[]) => ramda.splitAt(half, list))(array),
                },
            });

            expect(lags).toEqual([]);
        },
        120_000
    );
});
