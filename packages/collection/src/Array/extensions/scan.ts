/**
 * @summary Collects the accumulator after each step.
 * @param array - The input array.
 * @param step - The callback that updates the accumulator.
 * @param initial - The initial accumulator.
 * @returns The intermediate accumulators.
 *
 * @example
 * scan([1, 2, 3], (total, n) => total + n, 0); // [1, 3, 6]
 *
 * @see tests/Unit/Array/Extensions/Units/scan
 */
export const scan = <T, R>(array: readonly T[], step: (state: R, value: T, index: number) => R, initial: R) => {
    let state = initial;
    const results: R[] = [];

    array.forEach((value, index) => {
        state = step(state, value, index);
        results.push(state);
    });

    return results;
};
