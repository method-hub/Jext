import { describe, expect, expectTypeOf, it } from 'vitest';
import collection from '@metapraxis/jext-collection';
import { arrayBuffer } from '@Collection/ArrayBuffer';
import Value from '@Collection/Value';

describe('collection.extend should keep the base result type for a dynamic list', () => {
    it('when the list could contain the ArrayBuffer plugin but is empty', () => {
        const plugins: (typeof arrayBuffer)[] = [];

        const buffer = collection.extend(plugins)(new ArrayBuffer(1));

        expectTypeOf(buffer).toEqualTypeOf<Value<ArrayBuffer>>();
        expect(buffer.constructor).toBe(Value);
    });
});
