import { describe, expect, it } from 'vitest';
import lodash from 'lodash';
import * as toolkit from 'es-toolkit';
import * as ramda from 'ramda';
import { unzip } from '@Collection/Array/extensions';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';
import { race } from './support/race';

const SIZES = [10, 1_000, 100_000];

describe('unzip should be no slower than the libraries, function against functions, wrapper against wrappers', () => {
    it.each(SIZES)(
        'when the array has %i items',
        async (size) => {
            const pairs: [number, number][] = Array.from({ length: size }, (_item, index) => [index, -index]);

            const lags = await race(`unzip pairs, ${size}`, {
                functions: {
                    jext: () => unzip(pairs),
                    lodash: () => lodash.unzip(pairs),
                    toolkit: () => toolkit.unzip(pairs),
                    ramda: () => ramda.transpose(pairs),
                },
                wrappers: {
                    jext: () => ArrayExtensions.of(pairs).unzip().get(),
                    lodash: () => lodash(pairs).unzip().value(),
                    ramda: () => ramda.pipe(ramda.transpose<number>)(pairs),
                },
            });

            expect(lags).toEqual([]);
        },
        120_000
    );
});
