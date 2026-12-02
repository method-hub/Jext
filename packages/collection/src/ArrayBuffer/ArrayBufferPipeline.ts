import Pipeline from '@Collection/Pipeline';
import type ArrayBufferExtensions from './ArrayBufferExtensions';

/**
 * @summary Shared pipeline operations for a buffer wrapper.
 * @example
 * ArrayBufferExtensions.of(new ArrayBuffer(2)).tap(console.log);
 */
export default abstract class ArrayBufferPipeline<Installed extends string = never> extends Pipeline<
    ArrayBuffer,
    ArrayBufferExtensions<Installed>
> {}
