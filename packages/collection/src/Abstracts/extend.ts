import type { AnyPlugin } from '@Collection/Abstracts/Plugin';
import Failure from '@Collection/Abstracts/Failure';

/** @summary A function that wraps any value, with the `extend` method that adds plugins to it. */
interface Collector {
    /** Wraps a value: the first plugin whose `test` passes, otherwise the core. */
    (value: unknown): unknown;
    /** Returns a new collector with more plugins. */
    extend: (options: { readonly use: readonly AnyPlugin[] }) => Collector;
}

/**
 * @summary Builds a `collection` that asks the plugins first and the core after them.
 *
 * @description The installed list is copied into the closure, so a later change of the caller's array does not
 * change the function. A plugin whose `name` is already installed is skipped, as in `http.extend({ use })`. The
 * wrapper class of a new plugin is handed to `Failure`, so a failed chain skips its methods too.
 *
 * @param core - The core `collection`: it wraps every value no plugin takes.
 * @param installed - The plugins already installed.
 * @param added - The plugins to add after them.
 * @returns The new function.
 *
 * @example
 * extend(collection, [], [arrayBuffer])(new ArrayBuffer(2)).byteLength(); // 2
 *
 * @see tests/Unit/Abstracts/extend
 */
export default function extend(
    core: (value: unknown) => unknown,
    installed: readonly AnyPlugin[],
    added: readonly AnyPlugin[]
): Collector {
    const names = new Set(installed.map((plugin) => plugin.name));
    const fresh = added.filter((plugin) => !names.has(plugin.name) && names.add(plugin.name));
    const plugins = [...installed, ...fresh];

    for (const plugin of fresh) {
        if (plugin.wrapper) {
            Failure.adopt(plugin.wrapper, plugin.terminals ?? []);
        }
    }

    const collector = (value: unknown): unknown => {
        for (const plugin of plugins) {
            if (plugin.test(value)) {
                return plugin.wrap(value as never);
            }
        }

        return core(value);
    };

    collector.extend = (options: { readonly use: readonly AnyPlugin[] }): Collector =>
        extend(core, plugins, options.use);

    return collector;
}
