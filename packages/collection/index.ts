import ArrayExtensions from '@Collection/Array/ArrayExtensions';
import type { CollectionContext } from '@Collection/CollectionContext';
import type { Collection, CollectionPlugin } from '@Collection/CollectionTypes';
import MapExtensions from '@Collection/Map/MapExtensions';
import NumberExtensions from '@Collection/Number/NumberExtensions';
import ObjectExtensions from '@Collection/Object/ObjectExtensions';
import SetExtensions from '@Collection/Set/SetExtensions';
import StringExtensions from '@Collection/String/StringExtensions';
import type Value from '@Collection/Value';
import { isArrayBuffer, wrapOptional } from '@Collection/optional';
import { isArray, isMap, isNumber, isObject, isSet, isString } from '@Collection/types';

export type { Collection, CollectionPlugin, CollectionResult } from '@Collection/CollectionTypes';

/**
 * @summary Wraps a value with the collection's core or optional module.
 * @param value - The input value.
 * @param context - The factory registrations and initial write mode.
 * @returns The matching wrapper or undefined when the input has no recognized type.
 */
function wrap(value: unknown, context: CollectionContext): Value<unknown> | undefined {
    if (isArray(value)) {
        return new ArrayExtensions(value, context.inPlace, context);
    }

    if (isString(value)) {
        return new StringExtensions(value, context);
    }

    if (isNumber(value)) {
        return new NumberExtensions(value, context);
    }

    if (isSet(value)) {
        return new SetExtensions(value, context);
    }

    if (isMap(value)) {
        return new MapExtensions(value, context);
    }

    if (isArrayBuffer(value)) {
        return wrapOptional(value, context);
    }

    return isObject(value) ? new ObjectExtensions(value, context) : void 0;
}

/**
 * @summary Creates an isolated callable collection with the supplied registrations.
 * @param plugins - Registrations for optional modules.
 * @returns A collection factory.
 */
function createCollection<Installed extends string>(plugins: readonly CollectionPlugin[]): Collection<Installed> {
    const context: CollectionContext = { plugins, inPlace: false };

    return Object.assign((value: unknown) => wrap(value, context), {
        extend(additions: readonly CollectionPlugin[]) {
            const combined = new Map([...plugins, ...additions].map((plugin) => [plugin.name, plugin]));
            return createCollection([...combined.values()]);
        },
    }) as Collection<Installed>;
}

/**
 * @summary Wraps a value using the six built-in modules.
 * @example
 * collection([1, 2]).map((item) => item * 2).get(); // [2, 4]
 */
const collection = createCollection<never>([]);
export default collection;
