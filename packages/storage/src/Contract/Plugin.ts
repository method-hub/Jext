/**
 * @summary A plugin of a store, imported from a subpath export (`@metapraxis/jext-storage/ttl`).
 * @description Installed with `store.extend(plugin)`. The type parameter carries the key options that the plugin
 * adds (`{ ttl?: number }` for ttl); the runtime part of the contract comes with the first plugin.
 * @template Options - The key options the plugin adds.
 */
export interface StoragePlugin<Options extends object = object> {
    /** The name of the plugin, unique in a store. */
    readonly name: string;
    /** Only a type: the key options the plugin adds. Never set at runtime. */
    readonly '~options'?: Options;
}

/**
 * @summary The key options added by every plugin of a list, joined into one type.
 * @template Plugins - The installed plugins.
 */
export type PluginOptions<Plugins extends readonly StoragePlugin[]> = Plugins extends readonly [
    StoragePlugin<infer First>,
    ...infer Rest extends readonly StoragePlugin[],
]
    ? First & PluginOptions<Rest>
    : unknown;
