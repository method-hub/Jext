import type { CollectionContext } from './CollectionContext';
import type { OptionalResult } from './CollectionTypes';
import Value from './Value';

const byteLength = Object.getOwnPropertyDescriptor(ArrayBuffer.prototype, 'byteLength');

/**
 * @summary Checks the ArrayBuffer brand, including values from another realm.
 * @param value - The candidate buffer.
 * @returns Whether the value has the ArrayBuffer brand.
 */
export function isArrayBuffer(value: unknown): value is ArrayBuffer {
    if (!(value instanceof ArrayBuffer) && Object.prototype.toString.call(value) !== '[object ArrayBuffer]') {
        return false;
    }

    try {
        return typeof byteLength?.get?.call(value) === 'number';
    } catch {
        return false;
    }
}

/**
 * @summary Wraps an optional value with the matching registered module.
 * @param value - The optional value to wrap.
 * @param context - The active chain context, if any.
 * @returns A specialized wrapper or the base Value wrapper.
 */
export function wrapOptional<T, Installed extends string>(
    value: T,
    context?: CollectionContext
): OptionalResult<T, Installed> {
    if (!context) {
        return new Value(value) as OptionalResult<T, Installed>;
    }

    for (const plugin of context.plugins) {
        const result: Value<unknown> | undefined = plugin.wrap(value, context);

        if (result) {
            return result as OptionalResult<T, Installed>;
        }
    }

    return new Value(value, context) as OptionalResult<T, Installed>;
}
