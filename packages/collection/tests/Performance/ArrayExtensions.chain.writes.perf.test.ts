import { describe, expect, it } from 'vitest';
import { Bench } from 'tinybench';
import lodash from 'lodash';
import * as remeda from 'remeda';
import * as ramda from 'ramda';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

/**
 * A sample for a chain with writes: map → push → sort → reverse, the same steps in every variant.
 * `jext immutable` copies on every write; `jext mutable` copies once at `mutable()`.
 * `native` maps into a new array and then writes to it in place, the fastest correct plain code.
 * Performance tests measure, they do not gate CI: run them with `npm run tests:performance`.
 * Every variant must return the same value, so a faster variant cannot win by doing less work.
 */
const SIZES = [10, 1_000, 100_000, 1_000_000];

describe('ArrayExtensions chain with writes should be measured in immutable and mutable mode', () => {
    it.each(SIZES)(
        'when the array has %i items',
        async (size) => {
            const array = Array.from({ length: size }, (_item, index) => (index * 7919) % size);
            const double = (item: number): number => item * 2;
            const ascending = (left: number, right: number): number => left - right;
            const ramdaPipe = ramda.pipe(ramda.map(double), ramda.append(-1), ramda.sort(ascending), ramda.reverse);
            const variants: Record<string, () => unknown> = {
                native: () => {
                    const result = array.map(double);

                    result.push(-1);

                    return result.sort(ascending).reverse();
                },
                'jext immutable': () =>
                    ArrayExtensions.of<number>(array).map(double).push(-1).sort(ascending).reverse().get(),
                'jext mutable': () =>
                    ArrayExtensions.of<number>(array).mutable().map(double).push(-1).sort(ascending).reverse().get(),
                lodash: () => lodash.chain(array).map(double).concat(-1).sortBy().reverse().value(),
                remeda: () =>
                    remeda.pipe(
                        array,
                        remeda.map(double),
                        remeda.concat([-1]),
                        remeda.sort(ascending),
                        remeda.reverse()
                    ),
                ramda: () => ramdaPipe(array),
            };
            const bench = new Bench({ time: size >= 1_000_000 ? 1_000 : 300, iterations: 5 });

            for (const [name, run] of Object.entries(variants)) {
                bench.add(name, run);
            }

            await bench.run();
            console.info(`map → push → sort → reverse, ${size}`);
            console.table(bench.table());

            const results = Object.values(variants).map((run) => run());

            for (const result of results) {
                expect(result).toEqual(results[0]);
            }
        },
        120_000
    );
});
