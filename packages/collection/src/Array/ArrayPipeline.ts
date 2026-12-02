import Pipeline from '@Collection/Pipeline';
import type ArrayExtensions from '@Collection/Array/ArrayExtensions';

/**
 * @summary The pipeline layer of arrays: the typed `wrap` and the pipeline methods only arrays have.
 *
 * @description `transform`, `up`, `chain` and the conditionals live in the shared `Pipeline`. This layer keeps
 * `wrap`, which `ArrayExtensions` implements: it creates a wrapper of the same kind and may change the type
 * parameters, which the shared `Pipeline` cannot express. Methods that only arrays need go here too.
 *
 * @template T - The element type of the wrapped array.
 *
 * @example
 * collection([1, 2]).transform((array) => [...array].reverse()).get(); // [2, 1]
 */
export default abstract class ArrayPipeline<T> extends Pipeline<T[], ArrayExtensions<T>> {
    /**
     * @summary Wraps an array into the concrete array wrapper.
     *
     * @param array - The array to wrap.
     * @returns A new `ArrayExtensions`.
     */
    protected abstract wrap<U>(array: U[]): ArrayExtensions<U>;
}
