import Pipeline from '@Collection/Pipeline';
import type StringExtensions from '@Collection/String/StringExtensions';

/**
 * @summary The pipeline layer of strings: the typed `wrap` and the pipeline methods only strings have.
 *
 * @description `transform`, `up`, `chain` and the conditionals live in the shared `Pipeline`. This layer keeps
 * `wrap`, which `StringExtensions` implements: it creates a wrapper of the same kind and may change the type
 * parameters, which the shared `Pipeline` cannot express. Methods that only strings need go here too.
 *
 * @example
 * collection('a').transform((text) => text + 'b').get(); // 'ab'
 */
export default abstract class StringPipeline extends Pipeline<string, StringExtensions> {
    /**
     * @summary Says whether the value is empty: a string is empty only when it is `''`; spaces count as content.
     *
     * @returns `true` for `''`.
     */
    protected blank(): boolean {
        return this.value.length === 0;
    }

    /**
     * @summary Wraps a string into the concrete string wrapper.
     *
     * @param value - The string to wrap.
     * @returns A new `StringExtensions`.
     */
    protected abstract wrap(value: string): StringExtensions;
}
