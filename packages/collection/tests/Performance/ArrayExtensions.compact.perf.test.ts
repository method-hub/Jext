import { describe, expect, it } from 'vitest';
import lodash from 'lodash';
import * as toolkit from 'es-toolkit';
import { compact } from '@Collection/Array/extensions';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';
import { race } from './support/race';

const SIZES = [10, 1_000, 100_000];

describe('compact should be no slower than the libraries, function against functions, wrapper against wrappers', () => {
    it.each(SIZES)(
        'when the array has %i items',
        async (size) => {
            const array = Array.from({ length: size }, (_item, index) => (index % 3 === 0 ? 0 : index));

            const lags = await race(`compact, ${size}`, {
                functions: {
                    jext: () => compact(array),
                    lodash: () => lodash.compact(array),
                    toolkit: () => toolkit.compact(array),
                },
                wrappers: {
                    jext: () => ArrayExtensions.of<number>(array).compact().get(),
                    lodash: () => lodash(array).compact().value(),
                },
            });

            expect(lags).toEqual([]);
        },
        120_000
    );
});
