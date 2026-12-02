import { describe, expect, it } from 'vitest';
import { Bench } from 'tinybench';
import lodash from 'lodash';
import * as remeda from 'remeda';
import * as ramda from 'ramda';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

/**
 * A sample for a write method: append 100 elements one by one, each step a separate call, as in a loop.
 * Immutable variants copy the array on every step; `jext mutable` and `native` copy it once and write in place.
 * es-toolkit has no function that appends to an array, so it is not measured.
 * Performance tests measure, they do not gate CI: run them with `npm run tests:performance`.
 * Every variant must return the same value, so a faster variant cannot win by doing less work.
 */
const SIZES = [10, 1_000, 100_000];
const STEPS = 100;

describe('ArrayPrototype.push should be measured in immutable and mutable mode', () => {
    it.each(SIZES)(
        'when the array has %i items',
        async (size) => {
            const array = Array.from({ length: size }, (_item, index) => index);
            const variants: Record<string, () => unknown> = {
                native: () => {
                    const copy = array.slice();

                    for (let step = 0; step < STEPS; step += 1) {
                        copy.push(step);
                    }

                    return copy;
                },
                'native spread': () => {
                    let result = array;

                    for (let step = 0; step < STEPS; step += 1) {
                        result = [...result, step];
                    }

                    return result;
                },
                'jext immutable': () => {
                    let wrapper = ArrayExtensions.of<number>(array);

                    for (let step = 0; step < STEPS; step += 1) {
                        wrapper = wrapper.push(step);
                    }

                    return wrapper.get();
                },
                'jext mutable': () => {
                    const wrapper = ArrayExtensions.of<number>(array).mutable();

                    for (let step = 0; step < STEPS; step += 1) {
                        wrapper.push(step);
                    }

                    return wrapper.get();
                },
                lodash: () => {
                    let result = array;

                    for (let step = 0; step < STEPS; step += 1) {
                        result = lodash.concat(result, step);
                    }

                    return result;
                },
                remeda: () => {
                    let result = array;

                    for (let step = 0; step < STEPS; step += 1) {
                        result = remeda.concat(result, [step]);
                    }

                    return result;
                },
                ramda: () => {
                    let result = array;

                    for (let step = 0; step < STEPS; step += 1) {
                        result = ramda.append(step, result);
                    }

                    return result;
                },
            };
            const bench = new Bench({ time: 300, iterations: 5 });

            for (const [name, run] of Object.entries(variants)) {
                bench.add(name, run);
            }

            await bench.run();
            console.info(`push ${STEPS} elements one by one, ${size}`);
            console.table(bench.table());

            const results = Object.values(variants).map((run) => run());

            for (const result of results) {
                expect(result).toEqual(results[0]);
            }

            expect(array).toHaveLength(size);
        },
        120_000
    );
});
