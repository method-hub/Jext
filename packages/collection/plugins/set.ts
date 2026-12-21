import type { Plugin } from '@Collection/Abstracts/Plugin';
import SetExtensions from '@Collection/Set/SetExtensions';
import { isSet } from '@Collection/types';

export { SetExtensions };

/**
 * @summary The plugin that wraps a `Set` into `SetExtensions`, keeping the type of its elements.
 *
 * @example
 * const app = collection.extend({ use: [set] });
 * app(new Set([1, 2])).has(2).get(); // true
 *
 * @see tests/Feature/Plugins
 */
export const set: Plugin<Set<unknown>, SetExtensions<unknown>, <A>(value: Set<A>) => SetExtensions<A>> = {
    name: 'set',
    wrapper: SetExtensions,
    test: isSet,
    wrap: (value: Set<unknown>): SetExtensions<unknown> => new SetExtensions(value),
};
