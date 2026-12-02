/**
 * @summary A format that an application adds with `decoder()`: its name for `.as()` and the type of its data.
 *
 * @description Lives only in the types, as a feature of the client: `decoder({ name: 'yaml', … })` gives a
 * `Plugin<CustomFormat<'yaml', Config>>`, and a client with that plugin accepts `.as('yaml')` and types its data
 * as `Config`. Nothing of it exists at runtime.
 *
 * @template N - The name of the format.
 * @template D - The type of the decoded data.
 */
export interface CustomFormat<N extends string = string, D = unknown> {
    /** The name of the format, the argument of `.as()`. */
    readonly '~format': N;
    /** The type of the decoded data. */
    readonly '~data': D;
}
