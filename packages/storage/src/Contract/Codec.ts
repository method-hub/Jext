/**
 * @summary Turns a value into the stored string and back.
 * @description The default codec is JSON. A codec that throws makes the read fall back to the default with a
 * `DecodeError`, and the write fail with an `EncodeError`; the store never throws.
 * @template T - The type of the value.
 */
export interface Codec<T> {
    /**
     * @summary Turns a value into the string that is stored.
     *
     * @param value - The value to store.
     * @returns The string written to the area.
     */
    encode(value: T): string;

    /**
     * @summary Turns a stored string back into a value.
     *
     * @param raw - The string read from the area.
     * @returns The value.
     */
    decode(raw: string): T;
}
