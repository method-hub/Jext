import type ArrayExtensions from './ArrayExtensions';
import type { Case, Condition, Step } from '../Pipeline';

/** @summary The public wrapper surface for a source typed as a read-only array. */
export type ReadonlyArrayExtensions<T, Installed extends string = never> = Omit<
    ArrayExtensions<T, Installed>,
    'get' | 'value' | 'mutable' | 'immutable' | 'tap' | 'when' | 'unless' | 'alt' | 'cond' | 'chain'
> & {
    readonly value: readonly T[];
    get(): readonly T[];
    immutable(): ReadonlyArrayExtensions<T, Installed>;
    tap(callback?: (value: readonly T[]) => void): ReadonlyArrayExtensions<T, Installed>;
    when(
        condition: Condition<readonly T[]>,
        step: Step<ReadonlyArrayExtensions<T, Installed>>
    ): ReadonlyArrayExtensions<T, Installed>;
    unless(
        condition: Condition<readonly T[]>,
        step: Step<ReadonlyArrayExtensions<T, Installed>>
    ): ReadonlyArrayExtensions<T, Installed>;
    alt(
        condition: Condition<readonly T[]>,
        left: Step<ReadonlyArrayExtensions<T, Installed>>,
        right: Step<ReadonlyArrayExtensions<T, Installed>>
    ): ReadonlyArrayExtensions<T, Installed>;
    cond(
        cases: ReadonlyArray<Case<readonly T[], ReadonlyArrayExtensions<T, Installed>>>,
        otherwise?: Step<ReadonlyArrayExtensions<T, Installed>>
    ): ReadonlyArrayExtensions<T, Installed>;
    chain<R>(
        callback: (self: ReadonlyArrayExtensions<T, Installed>) => ReadonlyArrayExtensions<R, Installed>
    ): ReadonlyArrayExtensions<R, Installed>;
};
