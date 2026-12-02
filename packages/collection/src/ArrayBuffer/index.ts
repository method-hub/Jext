import type { CollectionContext } from '@Collection/CollectionContext';
import type { CollectionPlugin } from '@Collection/CollectionTypes';
import { isArrayBuffer } from '@Collection/optional';
import ArrayBufferExtensions from './ArrayBufferExtensions';

export { ArrayBufferExtensions };
export { toBytes } from './extensions/toBytes';

/** @summary Registration for native array buffers. */
export const arrayBuffer: CollectionPlugin<'array-buffer'> = {
    name: 'array-buffer',
    wrap(value: unknown, context: CollectionContext) {
        return isArrayBuffer(value) ? new ArrayBufferExtensions(value, context) : void 0;
    },
};
