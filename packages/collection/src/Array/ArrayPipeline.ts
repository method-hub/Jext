import Pipeline from '@Collection/Pipeline';
import type ArrayExtensions from '@Collection/Array/ArrayExtensions';

/**
 * @summary Pipeline methods of arrays: `transform`, `up` and `chain`.
 *
 * @description New wrappers are created through `wrap`, which `ArrayExtensions` implements, so this layer never
 * imports the class that extends it.
 *
 * @template T - The element type of the wrapped array.
 *
 * @example
 * collection([1, 2]).up([(array) => array.length]).get(); // [2]
 */
export default abstract class ArrayPipeline<T> extends Pipeline<T[], ArrayExtensions<T>> {
    protected readonly inPlace: boolean;

    constructor(array: T[], inPlace = false) {
        super(array);
        this.inPlace = inPlace;
    }

    /**
     * @summary Switches the chain to in-place writes on its own copy of the array.
     *
     * @description Copies the array once, so the array passed to `collection()` is never changed. After that, writes
     * (`push`, `sort`, `splice`…) change this copy and return the same wrapper instead of copying on every call.
     * Called on a wrapper that is already mutable, returns it as it is.
     *
     * @returns A wrapper in mutable mode over a copy of the array.
     *
     * @example
     * const source = [3, 1];
     * collection(source).mutable().push(2).sort().get(); // [1, 2, 3]; source is still [3, 1]
     *
     * @see tests/Unit/Array/ArrayPipeline
     */
    public mutable(): ArrayExtensions<T> {
        if (this.inPlace) {
            return this.self();
        }

        return this.wrap(this.value.slice(), true);
    }

    /**
     * @summary Switches the chain back to copy-on-write.
     *
     * @description Does not copy: the new wrapper holds the array of the mutable chain, and its writes work on copies
     * again. Keep writing through the wrapper it returns, not through the mutable one.
     *
     * @returns A wrapper in immutable mode over the same array.
     *
     * @example
     * collection([1]).mutable().push(2).immutable().push(3).get(); // [1, 2, 3]
     *
     * @see tests/Unit/Array/ArrayPipeline
     */
    public immutable(): ArrayExtensions<T> {
        return this.wrap(this.value, false);
    }

    /**
     * @summary Applies an array write in the selected mode.
     * @param change - The write to apply to the selected array.
     * @returns A wrapper over the edited array.
     */
    protected edit(change: (array: T[]) => void): ArrayExtensions<T> {
        if (this.inPlace) {
            change(this.value);

            return this.self();
        }

        const copy = this.value.slice();

        change(copy);

        return this.wrap(copy);
    }

    /**
     * @summary Passes an editable array to `callback` and wraps the array it returns.
     *
     * @param callback - Receives the current array in mutable mode or a shallow copy in immutable mode.
     * @returns A new wrapper of the returned array.
     *
     * @example
     * collection([3, 1, 2]).transform((array) => array.sort()).get(); // [1, 2, 3]
     *
     * @see tests/Unit/Array/ArrayPipeline
     */
    public transform<R>(callback: (array: T[]) => R[]): ArrayExtensions<R> {
        return this.wrap(callback(this.inPlace ? this.value : this.value.slice()));
    }

    /**
     * @summary Runs several callbacks on the array and collects their results.
     *
     * @description Every callback receives its own copy of the array, so one callback cannot affect another.
     *
     * @param calls - Callbacks that compute a result from the array; results may be of any type.
     * @returns A wrapper of the results, in the order of `calls`.
     *
     * @example
     * collection([3, 1, 2]).up([(array) => array.length, (array) => Math.max(...array)]).get(); // [3, 3]
     *
     * @see tests/Unit/Array/ArrayPipeline
     */
    public up<R>(calls: ReadonlyArray<(array: T[]) => R>): ArrayExtensions<R> {
        return this.wrap(calls.map((call) => call(this.value.slice())));
    }

    /**
     * @summary Passes the wrapper to `callback` and returns what it returns.
     *
     * @description Lets a reusable sequence of steps live in one function.
     *
     * @param callback - Receives the wrapper and returns the next array wrapper.
     * @returns The wrapper `callback` returned.
     *
     * @example
     * const double = (self: ArrayExtensions<number>) => self.map((item) => item * 2);
     * collection([1, 2]).chain(double).get(); // [2, 4]
     *
     * @see tests/Unit/Array/ArrayPipeline
     */
    public chain<R>(callback: (self: ArrayExtensions<T>) => ArrayExtensions<R>): ArrayExtensions<R> {
        return callback(this.self());
    }

    /**
     * @summary Wraps an array into the concrete array wrapper.
     *
     * @param array - The array to wrap.
     * @param inPlace - The editing mode, inherited from the current wrapper by default.
     * @returns A new `ArrayExtensions`.
     */
    protected abstract wrap<U>(array: U[], inPlace?: boolean): ArrayExtensions<U>;
}
