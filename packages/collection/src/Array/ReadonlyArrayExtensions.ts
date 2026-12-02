import type ArrayExtensions from './ArrayExtensions';
import type { Case, Condition, Step } from '../Pipeline';

/** @summary The public wrapper surface for a source typed as a read-only array. */
export type ReadonlyArrayExtensions<T> = Omit<
    ArrayExtensions<T>,
    'get' | 'value' | 'mutable' | 'immutable' | 'tap' | 'when' | 'unless' | 'alt' | 'cond' | 'chain'
> & {
    readonly value: readonly T[];
    get(): readonly T[];
    immutable(): ReadonlyArrayExtensions<T>;
    tap(callback?: (value: readonly T[]) => void): ReadonlyArrayExtensions<T>;
    when(condition: Condition<readonly T[]>, step: Step<ReadonlyArrayExtensions<T>>): ReadonlyArrayExtensions<T>;
    unless(condition: Condition<readonly T[]>, step: Step<ReadonlyArrayExtensions<T>>): ReadonlyArrayExtensions<T>;
    alt(
        condition: Condition<readonly T[]>,
        left: Step<ReadonlyArrayExtensions<T>>,
        right: Step<ReadonlyArrayExtensions<T>>
    ): ReadonlyArrayExtensions<T>;
    cond(
        cases: ReadonlyArray<Case<readonly T[], ReadonlyArrayExtensions<T>>>,
        otherwise?: Step<ReadonlyArrayExtensions<T>>
    ): ReadonlyArrayExtensions<T>;
    chain<R>(callback: (self: ReadonlyArrayExtensions<T>) => ReadonlyArrayExtensions<R>): ReadonlyArrayExtensions<R>;
};
