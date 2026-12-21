import ArrayExtensions from '@Collection/Array/ArrayExtensions';
import BooleanPipeline from '@Collection/Boolean/BooleanPipeline';
import NumberExtensions from '@Collection/Number/NumberExtensions';
import { toXml } from '@Collection/utils';

/**
 * @summary Conversions of a boolean into other formats and types.
 *
 * @example
 * collection(true).toNumber().get(); // 1
 */
export default abstract class BooleanRoot extends BooleanPipeline {
    /**
     * @summary Writes the boolean as text.
     *
     * @returns `'true'` or `'false'`.
     *
     * @example
     * collection(false).toString(); // 'false'
     *
     * @see tests/Unit/Boolean/BooleanRoot
     */
    public toString(): string {
        return String(this.value);
    }

    /**
     * @summary Serializes the boolean into JSON.
     *
     * @returns `'true'` or `'false'`.
     *
     * @example
     * collection(true).toJson(); // 'true'
     *
     * @see tests/Unit/Boolean/BooleanRoot
     */
    public toJson(): string {
        return JSON.stringify(this.value);
    }

    /**
     * @summary Serializes the boolean into one XML element.
     *
     * @param tag - The name of the element; `'value'` by default.
     * @returns The XML text without a declaration.
     * @throws TypeError when `tag` is not a valid XML name.
     *
     * @example
     * collection(true).toXML('active'); // '<active>true</active>'
     *
     * @see tests/Unit/Boolean/BooleanRoot
     */
    public toXML(tag: string = 'value'): string {
        return toXml(tag, this.value);
    }

    /**
     * @summary Turns the boolean into a number.
     *
     * @returns A wrapper of `1` for `true` and `0` for `false`.
     *
     * @example
     * collection(true).toNumber().get(); // 1
     *
     * @see tests/Unit/Boolean/BooleanRoot
     */
    public toNumber(): NumberExtensions {
        return new NumberExtensions(Number(this.value));
    }

    /**
     * @summary Puts the boolean into an array.
     *
     * @returns A wrapper of `[value]`.
     *
     * @example
     * collection(false).toArray().get(); // [false]
     *
     * @see tests/Unit/Boolean/BooleanRoot
     */
    public toArray(): ArrayExtensions<boolean> {
        return new ArrayExtensions<boolean>([this.value]);
    }
}
