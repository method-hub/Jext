import { and, type Operand, or, xor } from '@Collection/Boolean/extensions';
import BooleanPrototype from '@Collection/Boolean/BooleanPrototype';
import type Wrapped from '@Collection/Abstracts/Wrapped';
import wrapAny from '@Collection/Abstracts/wrapAny';

/**
 * @summary The boolean wrapper that `collection()`, `is()` and every check of the other wrappers return.
 *
 * @description A wrapper is an object, and an object is always truthy: `if (collection(list).is(isEmpty))` is always
 * `true`. Read the boolean with `get()` before using it in `if`, `!` or `&&`.
 *
 * @example
 * collection([1, 2]).is((list) => list.length > 1).and(() => true).get(); // true
 */
export default class BooleanExtensions extends BooleanPrototype {
    /**
     * @summary Creates a new BooleanExtensions instance wrapping the given boolean.
     *
     * @param value - The boolean to wrap.
     * @returns A new wrapper.
     *
     * @example
     * BooleanExtensions.of(true).get(); // true
     */
    public static of(value: boolean): BooleanExtensions {
        return new BooleanExtensions(value);
    }

    /**
     * @summary Logical AND with a second condition.
     *
     * @param other - A boolean, or a function that is called only when the value is `true`.
     * @returns A new wrapper of `value && other`.
     *
     * @example
     * collection(true).and(() => false).get(); // false
     *
     * @see tests/Unit/Boolean/Extensions/Facade/BooleanExtensions.and
     */
    public and(other: Operand): BooleanExtensions {
        return new BooleanExtensions(and(this.value, other));
    }

    /**
     * @summary Logical OR with a second condition.
     *
     * @param other - A boolean, or a function that is called only when the value is `false`.
     * @returns A new wrapper of `value || other`.
     *
     * @example
     * collection(false).or(true).get(); // true
     *
     * @see tests/Unit/Boolean/Extensions/Facade/BooleanExtensions.or
     */
    public or(other: Operand): BooleanExtensions {
        return new BooleanExtensions(or(this.value, other));
    }

    /**
     * @summary Logical exclusive OR with a second condition.
     *
     * @param other - A boolean, or a function that computes it; always read.
     * @returns A new wrapper, `true` when exactly one of the two is `true`.
     *
     * @example
     * collection(true).xor(true).get(); // false
     *
     * @see tests/Unit/Boolean/Extensions/Facade/BooleanExtensions.xor
     */
    public xor(other: Operand): BooleanExtensions {
        return new BooleanExtensions(xor(this.value, other));
    }

    /**
     * @summary Negates the value.
     *
     * @returns A new wrapper of `!value`.
     *
     * @example
     * collection(true).not().get(); // false
     *
     * @see tests/Unit/Boolean/Extensions/Facade/BooleanExtensions.not
     */
    public not(): BooleanExtensions {
        return new BooleanExtensions(!this.value);
    }

    /**
     * @summary Picks one of two values by the boolean and wraps it.
     *
     * @description The chain goes on with the wrapper of the picked value, the same one `collection()` would give
     * it; a value without a wrapper (`null`, `undefined`, a function) is returned as it is.
     *
     * @template A - The type of the value for `true`.
     * @template B - The type of the value for `false`.
     * @param onTrue - Returned when the value is `true`.
     * @param onFalse - Returned when the value is `false`.
     * @returns The wrapper of the picked value.
     *
     * @example
     * collection(false).choose('admin', 'user').capitalize().get(); // 'User'
     *
     * @see tests/Unit/Boolean/Extensions/Facade/BooleanExtensions.choose
     */
    public choose<A, B>(onTrue: A, onFalse: B): Wrapped<A | B> {
        const picked = this.value ? onTrue : onFalse;

        return (wrapAny(picked) ?? picked) as Wrapped<A | B>;
    }

    /** @inheritDoc */
    protected self(): BooleanExtensions {
        return this;
    }

    /** @inheritDoc */
    protected wrap(value: boolean): BooleanExtensions {
        return new BooleanExtensions(value);
    }

    /** @inheritDoc */
    protected wrapAny(value: unknown): unknown {
        return wrapAny(value);
    }
}
