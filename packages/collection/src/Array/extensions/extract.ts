/**
 * @summary Extracts elements from an array, including nested ones.
 *
 * @description This function first flattens the source array to a single level, then returns a new array containing
 * only the elements specified in `extracting`.
 *
 * @param target - The array to flatten and filter; nested arrays are flattened completely.
 * @param extracting - One value or an array of values to keep.
 * @returns A new flat array with only the given values.
 */
export const extract = <A>(target: A[], extracting: A | A[]): A[] => {
    // flat(Infinity) leaves no arrays, so every element is one of the values the array holds
    const flat = target.flat(Infinity) as A[];

    return flat.filter((item) => (Array.isArray(extracting) ? extracting.includes(item) : item === extracting));
};
