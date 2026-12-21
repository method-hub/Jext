import { describe, expect, it } from 'vitest';
import collection from '@metapraxis/jext-collection';
import { arrayBuffer } from '@metapraxis/jext-collection/array-buffer';
import type { AnyPlugin } from '@Collection/Abstracts/Plugin';
import ObjectExtensions from '@Collection/Object/ObjectExtensions';

describe('collection.extend should keep the plugins it was given', () => {
    it('when the array passed as use is changed afterwards', () => {
        const use: AnyPlugin[] = [];
        const extended = collection.extend({ use });

        use.push(arrayBuffer);

        expect(extended(new ArrayBuffer(1))).toBeInstanceOf(ObjectExtensions);
    });
});
