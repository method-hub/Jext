import BooleanRoot from '@Collection/Boolean/BooleanRoot';

/**
 * @summary Native `Boolean.prototype` methods: there are none beyond `toString` and `valueOf`.
 *
 * @description `toString` lives in `BooleanRoot` and `valueOf` is `get()`, so this layer is empty. It stays so that
 * every type has the same ladder.
 *
 * @example
 * collection(true).get(); // true
 */
export default abstract class BooleanPrototype extends BooleanRoot {}
