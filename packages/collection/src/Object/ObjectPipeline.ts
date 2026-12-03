import Pipeline from '@Collection/Pipeline';
import type ObjectExtensions from '@Collection/Object/ObjectExtensions';

/**
 * @summary The pipeline layer of objects: the typed `wrap` and the pipeline methods only objects have.
 *
 * @description `transform`, `up`, `chain` and the conditionals live in the shared `Pipeline`. This layer keeps
 * `wrap`, which `ObjectExtensions` implements: it creates a wrapper of the same kind and may change the type
 * parameters, which the shared `Pipeline` cannot express. Methods that only objects need go here too.
 *
 * @template T - The type of the wrapped object.
 *
 * @example
 * collection({ a: 1 }).transform((object) => ({ ...object, a: 2 })).get(); // { a: 2 }
 */
export default abstract class ObjectPipeline<T extends object> extends Pipeline<T, ObjectExtensions<T>> {
    /**
     * @summary Says whether the value is empty: an object is empty when it has no own enumerable keys.
     *
     * @returns `true` for `{}`.
     */
    protected blank(): boolean {
        return Object.keys(this.value).length === 0;
    }

    /**
     * @summary Wraps an object into the concrete object wrapper.
     *
     * @param object - The object to wrap.
     * @returns A new `ObjectExtensions`.
     */
    protected abstract wrap<R extends object>(object: R): ObjectExtensions<R>;
}
