import Pipeline from '@Collection/Pipeline';
import type SetExtensions from '@Collection/Set/SetExtensions';

/**
 * @summary The pipeline layer of sets: the typed `wrap` and the pipeline methods only sets have.
 *
 * @description `transform`, `up`, `chain` and the conditionals live in the shared `Pipeline`. This layer keeps
 * `wrap`, which `SetExtensions` implements: it creates a wrapper of the same kind and may change the type
 * parameters, which the shared `Pipeline` cannot express. Methods that only sets need go here too.
 *
 * @template T - The value type of the wrapped set.
 *
 * @example
 * collection(new Set([1, 2])).up([(set) => set.size]).get(); // [2]
 */
export default abstract class SetPipeline<T> extends Pipeline<Set<T>, SetExtensions<T>> {
    /**
     * @summary Says whether the value is empty: a set is empty when it has no values.
     *
     * @returns `true` for an empty set.
     */
    protected blank(): boolean {
        return this.value.size === 0;
    }

    /**
     * @summary Wraps a set into the concrete set wrapper.
     *
     * @param set - The set to wrap.
     * @returns A new `SetExtensions`.
     */
    protected abstract wrap<U>(set: Set<U>): SetExtensions<U>;
}
