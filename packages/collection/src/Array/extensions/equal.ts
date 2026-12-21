/** @summary Corresponding objects on the active comparison path. */
type ComparisonPath = {
    /** Objects already visited on the left. */
    left: WeakMap<object, object>;
    /** Objects already visited on the right. */
    right: WeakMap<object, object>;
};

/**
 * @summary Compares own enumerable properties, including symbols.
 * @param left - The left object.
 * @param right - The right object.
 * @param path - The active cycle mappings.
 * @returns Whether the objects have corresponding properties.
 */
function sameProperties(left: object, right: object, path: ComparisonPath): boolean {
    const array = Array.isArray(left);
    const propertyIsPresent = (object: object, key: PropertyKey) =>
        array
            ? Object.prototype.hasOwnProperty.call(object, key)
            : Object.prototype.propertyIsEnumerable.call(object, key);
    const keys = Reflect.ownKeys(left).filter((key) => propertyIsPresent(left, key));
    const other = Reflect.ownKeys(right).filter((key) => propertyIsPresent(right, key));

    return (
        keys.length === other.length &&
        keys.every(
            (key) => propertyIsPresent(right, key) && compare(Reflect.get(left, key), Reflect.get(right, key), path)
        )
    );
}

/**
 * @summary Compares supported objects after checking prototypes and cycles.
 * @param left - The left object.
 * @param right - The right object.
 * @param path - The active cycle mappings.
 * @returns Whether the objects have equal contents.
 */
function sameContents(left: object, right: object, path: ComparisonPath): boolean {
    if (Array.isArray(left) && Array.isArray(right)) {
        return left.length === right.length && sameProperties(left, right, path);
    }

    if (left instanceof Date && right instanceof Date) {
        return Object.is(left.getTime(), right.getTime());
    }

    if (left instanceof RegExp && right instanceof RegExp) {
        return left.source === right.source && left.flags === right.flags;
    }

    if (left instanceof Map && right instanceof Map) {
        return (
            left.size === right.size &&
            [...left].every(([key, value]) => right.has(key) && compare(value, right.get(key), path))
        );
    }

    if (left instanceof Set && right instanceof Set) {
        return left.size === right.size && [...left].every((value: unknown) => right.has(value));
    }

    const prototype: unknown = Object.getPrototypeOf(left);

    return (prototype === null || prototype === Object.prototype) && sameProperties(left, right, path);
}

/**
 * @summary Compares values structurally, tracking corresponding objects on the current path.
 * @param left - The left value.
 * @param right - The right value.
 * @param path - The active cycle mappings.
 * @returns Whether the values are equal.
 */
function compare(left: unknown, right: unknown, path: ComparisonPath): boolean {
    if (left === right || Object.is(left, right)) {
        return true;
    }

    if (!left || !right || typeof left !== 'object' || typeof right !== 'object') {
        return false;
    }

    if (Object.getPrototypeOf(left) !== Object.getPrototypeOf(right)) {
        return false;
    }

    if (path.left.has(left) || path.right.has(right)) {
        return path.left.get(left) === right && path.right.get(right) === left;
    }

    path.left.set(left, right);
    path.right.set(right, left);
    const matches = sameContents(left, right, path);

    path.left.delete(left);
    path.right.delete(right);

    return matches;
}

/**
 * @summary Compares arrays structurally, distinguishing holes and handling cycles.
 * @param array - The input array.
 * @param other - The second array.
 * @returns Whether the nested values match.
 *
 * @example
 * equal([{ a: [1] }], [{ a: [1] }]); // true
 * equal([1, , 3], [1, undefined, 3]); // false
 *
 * @see tests/Unit/Array/Extensions/Units/equal
 */
export const equal = (array: readonly unknown[], other: readonly unknown[]): boolean =>
    compare(array, other, { left: new WeakMap(), right: new WeakMap() });
