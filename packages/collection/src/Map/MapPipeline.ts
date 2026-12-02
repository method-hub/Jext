import Pipeline from '@Collection/Pipeline';
import type MapExtensions from '@Collection/Map/MapExtensions';

/**
 * @summary The pipeline layer of maps: the typed `wrap` and the pipeline methods only maps have.
 *
 * @description `transform`, `up`, `chain` and the conditionals live in the shared `Pipeline`. This layer keeps
 * `wrap`, which `MapExtensions` implements: it creates a wrapper of the same kind and may change the type
 * parameters, which the shared `Pipeline` cannot express. Methods that only maps need go here too.
 *
 * @template K - The key type of the wrapped map.
 * @template V - The value type of the wrapped map.
 *
 * @example
 * collection(new Map([['a', 1]])).up([(map) => map.size]).get(); // [1]
 */
export default abstract class MapPipeline<K, V> extends Pipeline<Map<K, V>, MapExtensions<K, V>> {
    /**
     * @summary Says whether the value is empty: a map is empty when it has no entries.
     *
     * @returns `true` for an empty map.
     */
    protected blank(): boolean {
        return this.value.size === 0;
    }

    /**
     * @summary Wraps a map into the concrete map wrapper.
     *
     * @param map - The map to wrap.
     * @returns A new `MapExtensions`.
     */
    protected abstract wrap<RK, RV>(map: Map<RK, RV>): MapExtensions<RK, RV>;
}
