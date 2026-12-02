import Pipeline from '@Collection/Pipeline';
import type NumberExtensions from '@Collection/Number/NumberExtensions';

/**
 * @summary The pipeline layer of numbers: the typed `wrap` and the pipeline methods only numbers have.
 *
 * @description `transform`, `up`, `chain` and the conditionals live in the shared `Pipeline`. This layer keeps
 * `wrap`, which `NumberExtensions` implements: it creates a wrapper of the same kind and may change the type
 * parameters, which the shared `Pipeline` cannot express. Methods that only numbers need go here too.
 *
 * @example
 * collection(2).transform((n) => n * 2).get(); // 4
 */
export default abstract class NumberPipeline extends Pipeline<number, NumberExtensions> {
    /**
     * @summary Wraps a number into the concrete number wrapper.
     *
     * @param value - The number to wrap.
     * @returns A new `NumberExtensions`.
     */
    protected abstract wrap(value: number): NumberExtensions;
}
