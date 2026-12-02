import { withWriteMode, type CollectionContext } from '@Collection/CollectionContext';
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
export default abstract class ArrayPipeline<T, Installed extends string = never> extends Pipeline<
    T[],
    ArrayExtensions<T, Installed>
> {
    protected readonly inPlace: boolean;

    constructor(array: T[], inPlace = false, context?: CollectionContext) {
        super(array, withWriteMode(context, inPlace));
        this.inPlace = inPlace;
    }

    /**
     * @summary Enables writes to the current array for the resulting chain.
     * @returns A wrapper in mutable mode.
     * @example
     * collection([1]).mutable().push(2);
     */
    public mutable(): ArrayExtensions<T, Installed> {
        return this.wrap(this.value, true);
    }

    /**
     * @summary Enables copy-on-write for the resulting chain.
     * @returns A wrapper in immutable mode.
     * @example
     * collection([1]).mutable().immutable().push(2);
     */
    public immutable(): ArrayExtensions<T, Installed> {
        return this.wrap(this.value, false);
    }

    /**
     * @summary Applies an array write in the selected mode.
     * @param change - The write to apply to the selected array.
     * @returns A wrapper over the edited array.
     */
    protected edit(change: (array: T[]) => void): ArrayExtensions<T, Installed> {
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
     */
    public transform<R>(callback: (array: T[]) => R[]): ArrayExtensions<R, Installed> {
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
     */
    public up<R>(calls: ReadonlyArray<(array: T[]) => R>): ArrayExtensions<R, Installed> {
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
     */
    public chain<R>(
        callback: (self: ArrayExtensions<T, Installed>) => ArrayExtensions<R, Installed>
    ): ArrayExtensions<R, Installed> {
        return callback(this.self());
    }

    /**
     * @summary Wraps an array into the concrete array wrapper.
     *
     * @param array - The array to wrap.
     * @param inPlace - The editing mode, inherited from the current wrapper by default.
     * @returns A new `ArrayExtensions`.
     */
    protected abstract wrap<U>(array: U[], inPlace?: boolean): ArrayExtensions<U, Installed>;
}
