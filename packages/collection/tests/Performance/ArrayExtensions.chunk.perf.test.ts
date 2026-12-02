import { describe, expect, it } from 'vitest';
import { Bench } from 'tinybench';
import lodash from 'lodash';
import * as toolkit from 'es-toolkit';
import * as remeda from 'remeda';
import * as ramda from 'ramda';
import { chunk } from '@Collection/Array/extensions';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

/**
 * A sample for an extension: the bare function and the same call through the wrapper, against the libraries.
 * The gap between `jext` and `jext wrapper` is the cost of the wrapper itself.
 * Performance tests measure, they do not gate CI: run them with `npm run tests:performance`.
 * Every variant must return the same value, so a faster variant cannot win by doing less work.
 */
const SIZES = [10, 1_000, 100_000, 1_000_000];

describe('ArrayExtensions.chunk should be measured as a function and through the wrapper', () => {
    it.each(SIZES)(
        'when the array has %i items',
        async (size) => {
            const array = Array.from({ length: size }, (_item, index) => index);
            const variants: Record<string, () => unknown> = {
                jext: () => chunk<number>(array, 3),
                'jext wrapper': () => ArrayExtensions.of<number>(array).chunk(3).get(),
                lodash: () => lodash.chunk(array, 3),
                toolkit: () => toolkit.chunk(array, 3),
                remeda: () => remeda.chunk(array, 3),
                ramda: () => ramda.splitEvery(3, array),
            };
            const bench = new Bench({ time: size >= 1_000_000 ? 1_000 : 300, iterations: 5 });

            for (const [name, run] of Object.entries(variants)) {
                bench.add(name, run);
            }

            await bench.run();
            console.info(`chunk by 3, ${size}`);
            console.table(bench.table());

            const results = Object.values(variants).map((run) => run());

            for (const result of results) {
                expect(result).toEqual(results[0]);
            }
        },
        120_000
    );
});
