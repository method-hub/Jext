import { describe, expect, it } from 'vitest';
import lodash from 'lodash';
import * as remeda from 'remeda';
import * as ramda from 'ramda';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';
import { race } from './support/race';

/**
 * A write in a loop: append 100 elements one by one, each step a separate call.
 * The mutable wrapper is the yardstick (ADR 0005): it copies once and writes in place; the immutable wrapper and the
 * native loop are shown for reference. es-toolkit has no function that appends to an array, so it is not measured.
 */
const SIZES = [10, 1_000, 100_000];
const STEPS = 100;

describe('ArrayPrototype.push in a loop should be no slower than the libraries', () => {
    it.each(SIZES)(
        'when the array has %i items',
        async (size) => {
            const array = Array.from({ length: size }, (_item, index) => index);

            const lags = await race(`push ${STEPS} elements one by one, ${size}`, {
                wrappers: {
                    native: () => {
                        const copy = array.slice();

                        for (let step = 0; step < STEPS; step += 1) {
                            copy.push(step);
                        }

                        return copy;
                    },
                    jext: () => {
                        const wrapper = ArrayExtensions.of<number>(array).mutable();

                        for (let step = 0; step < STEPS; step += 1) {
                            wrapper.push(step);
                        }

                        return wrapper.get();
                    },
                    'jext immutable': () => {
                        let wrapper = ArrayExtensions.of<number>(array);

                        for (let step = 0; step < STEPS; step += 1) {
                            wrapper = wrapper.push(step);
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
                },
            });

            expect(lags).toEqual([]);
        },
        120_000
    );
});
