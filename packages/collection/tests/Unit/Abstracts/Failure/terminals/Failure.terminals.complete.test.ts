import { describe, expectTypeOf, it } from 'vitest';
import type ArrayExtensions from '@Collection/Array/ArrayExtensions';
import type BooleanExtensions from '@Collection/Boolean/BooleanExtensions';
import type MapExtensions from '@Collection/Map/MapExtensions';
import type NumberExtensions from '@Collection/Number/NumberExtensions';
import type ObjectExtensions from '@Collection/Object/ObjectExtensions';
import type SetExtensions from '@Collection/Set/SetExtensions';
import type StringExtensions from '@Collection/String/StringExtensions';
import type Value from '@Collection/Value';
import { TERMINAL_NAMES } from '@Collection/Abstracts/Failure';

type Raw<W> = {
    [K in keyof W]-?: W[K] extends (...args: never[]) => infer R ? ([R] extends [Value<unknown>] ? never : K) : K;
}[keyof W];

type Wrappers =
    | ArrayExtensions<unknown>
    | BooleanExtensions
    | MapExtensions<unknown, unknown>
    | NumberExtensions
    | ObjectExtensions<object>
    | SetExtensions<unknown>
    | StringExtensions;

type RawKeys = Wrappers extends infer W ? (W extends unknown ? Raw<W> : never) : never;

type Own = 'catch' | 'get' | 'result' | 'value';

// Their return type is generic, so the check cannot resolve it; they return a wrapper (see their tests).
type Generic = 'chain' | 'choose' | 'flat' | 'fork' | 'pipe' | 'scan' | 'validate' | 'zip';

// Returns ArrayLazy: the failed chain answers its methods by the same names as the Array wrapper.
type Lazy = 'lazy';

describe('Failure.TERMINAL_NAMES should list every method that ends a chain with a raw value', () => {
    it('when the wrappers are compared with the list', () => {
        type Listed = Exclude<(typeof TERMINAL_NAMES)[number], Own>;

        expectTypeOf<Listed>().toEqualTypeOf<Exclude<RawKeys, Own | Generic | Lazy>>();
    });
});
