import type { CollectionPlugin } from './CollectionTypes';

/** @summary The registrations and write mode carried by one chain. */
export interface CollectionContext {
    /** The plugins active in this chain. */
    readonly plugins: readonly CollectionPlugin[];
    /** Whether array writes edit the current container in place. */
    readonly inPlace: boolean;
}

/**
 * @summary Copies the context only when the array write mode changes.
 * @param context - The existing context, if any.
 * @param inPlace - The write mode for the next wrapper.
 * @returns The context for the next wrapper.
 */
export function withWriteMode(context: CollectionContext | undefined, inPlace: boolean): CollectionContext | undefined {
    if ((context?.inPlace ?? false) === inPlace) {
        return context;
    }

    return { plugins: context?.plugins ?? [], inPlace };
}
