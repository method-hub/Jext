/**
 * @summary Compares array positions without descending into nested values.
 * @param array - The input array.
 * @param other - The second array.
 * @returns Whether the positions match.
 *
 * @example
 * same([1, NaN], [1, NaN]); // true
 * same([[1]], [[1]]); // false
 *
 * @see tests/Unit/Array/Extensions/Units/same
 */
export const same = (array: readonly unknown[], other: readonly unknown[]): boolean => {
    if (array === other) {
        return true;
    }

    if (array.length !== other.length) {
        return false;
    }

    for (let index = 0; index < array.length; index += 1) {
        const present = Object.prototype.hasOwnProperty.call(array, index);

        if (present !== Object.prototype.hasOwnProperty.call(other, index)) {
            return false;
        }

        if (present && array[index] !== other[index] && !Object.is(array[index], other[index])) {
            return false;
        }
    }

    return true;
};
