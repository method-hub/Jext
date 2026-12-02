import type { Plugin } from '@Collection/Abstracts/Plugin';
import MapExtensions from '@Collection/Map/MapExtensions';
import { isMap } from '@Collection/types';

export { MapExtensions };

/**
 * @summary The plugin that wraps a `Map` into `MapExtensions`, keeping the types of its keys and values.
 *
 * @example
 * const app = collection.extend({ use: [map] });
 * app(new Map([['a', 1]])).mapValues((n) => n * 2).get(); // Map { 'a' => 2 }
 *
 * @see tests/Feature/Plugins
 */
export const map: Plugin<
    Map<unknown, unknown>,
    MapExtensions<unknown, unknown>,
    <K, V>(value: Map<K, V>) => MapExtensions<K, V>
> = {
    name: 'map',
    wrapper: MapExtensions,
    test: isMap,
    wrap: (value: Map<unknown, unknown>): MapExtensions<unknown, unknown> => new MapExtensions(value),
};
