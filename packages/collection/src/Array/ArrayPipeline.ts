import Pipeline from '@Collection/Pipeline';
import type ArrayExtensions from '@Collection/Array/ArrayExtensions';
import ArrayLazy from '@Collection/Array/ArrayLazy';

/**
 * @summary The pipeline layer of arrays: the typed `wrap` and the write modes `mutable` and `immutable`.
 *
 * @description `transform`, `up` and `chain` live in the shared `Pipeline`. New wrappers are created through `wrap`,
 * which `ArrayExtensions` implements, so this layer never imports the class that extends it.
 *
 * @template T - The element type of the wrapped array.
 *
 * @example
 * collection([1, 2]).mutable().push(3).get(); // [1, 2, 3]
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
     * @summary Starts a lazy chain: the next `map`, `filter`, `take`, `drop`, `takeWhile` and `dropWhile` run in one
     * pass, without intermediate arrays, only when the result is read.
     *
     * @description Does not copy the array. `toArray()` on the lazy chain comes back to a wrapper in the write mode
     * of this one. Worth it for long arrays and for chains that end with `take`, `first` or `find`.
     *
     * @returns A lazy chain over the array.
     *
     * @example
     * collection(million).lazy().map((n) => n * 2).filter((n) => n % 3 === 0).take(10).get(); // [0, 6, …, 54], read 28 items
     *
     * @see tests/Unit/Array/ArrayPipeline
     */
    public lazy(): ArrayLazy<T> {
        return new ArrayLazy<T>(this.value, (array) => this.wrap(array));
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
     * @summary Says whether the value is empty: an array is empty when it has no elements.
     *
     * @returns `true` for `[]`.
     */
    protected blank(): boolean {
        return this.value.length === 0;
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
