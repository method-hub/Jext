import Pipeline from '@Collection/Pipeline';
import type BooleanExtensions from '@Collection/Boolean/BooleanExtensions';

/**
 * @summary The pipeline layer of booleans: the typed `wrap` and the pipeline methods only booleans have.
 *
 * @description The shared methods live in `Pipeline`. This layer keeps `wrap`, which `BooleanExtensions`
 * implements, and says what "empty" means for a boolean: never, so `whenEmpty` never runs.
 *
 * @example
 * collection(true).transform((flag) => !flag).get(); // false
 */
export default abstract class BooleanPipeline extends Pipeline<boolean, BooleanExtensions> {
    /**
     * @summary A boolean is never empty.
     *
     * @returns Always `false`.
     */
    protected blank(): boolean {
        return false;
    }

    /**
     * @summary Wraps a boolean into the concrete boolean wrapper.
     *
     * @param value - The boolean to wrap.
     * @returns A new `BooleanExtensions`.
     */
    protected abstract wrap(value: boolean): BooleanExtensions;
}
