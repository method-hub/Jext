import type { Feature } from '@Http/Contract/Feature';

/**
 * @summary A plugin of the client: installed with `http.extend({ use: [plugin] })`, it adds what its import brings.
 *
 * @description A plugin lives in its own subpath export (`@metapraxis/jext-http/csv`), so its code reaches a bundle
 * only when it is imported. Its type carries the features it adds, and the client returned by `extend()` has them.
 *
 * @template F - The features the plugin adds.
 *
 * @example
 * import { csv } from '@metapraxis/jext-http/csv';
 *
 * const { data: rows } = await http.extend({ use: [csv] }).get('/report').as('csv'); // string[][]
 */
export interface Plugin<F extends Feature = Feature> {
    /** The name of the plugin, as its subpath and its export are named. */
    readonly name: string;
    /** Carries the features in the type only; never set at runtime. */
    readonly '~features'?: F;
}

/**
 * @summary The features that a list of plugins adds.
 *
 * @template P - The plugins.
 */
export type Installs<P> = P extends Plugin<infer F> ? F : never;
