import { expect } from 'vitest';
import { Bench } from 'tinybench';

/**
 * @summary Variants of one form, by name: `jext` is measured, a name that starts with `jext ` or `native` is shown
 * for reference only, every other name is a competitor.
 */
export type Variants = Record<string, () => unknown>;

/** @summary The forms of one task: bare functions and wrappers (lodash `_()`, remeda and ramda `pipe`). */
export interface Forms {
    /** Bare functions: `chunk(array, 3)` against `lodash.chunk(array, 3)`. */
    functions?: Variants;
    /** Wrappers and pipes: `collection(array).chunk(3)` against `lodash(array).chunk(3).value()`. */
    wrappers?: Variants;
}

/** @summary Options of a race. */
export interface RaceOptions {
    /** Turns every result into one shape before they are compared, when the libraries return different ones. */
    normalize?: (result: unknown) => unknown;
    /** Milliseconds every variant runs; 250 by default. */
    time?: number;
}

/** How much slower than the best competitor jext may be: measurements spread by a few percent. */
const TOLERANCE = 0.9;

/**
 * @summary Tells whether a variant is a competitor, not jext or a reference.
 * @param name - The name of the variant.
 * @returns `true` for lodash, es-toolkit, remeda and ramda variants.
 */
const isCompetitor = (name: string): boolean =>
    name !== 'jext' && !name.startsWith('jext ') && !name.startsWith('native');

/**
 * @summary Checks that every variant of every form returns the same value, so no variant wins by doing less.
 * @param forms - The forms of the task.
 * @param normalize - Turns a result into the shape that is compared.
 */
const expectSameResults = (forms: Forms, normalize: (result: unknown) => unknown): void => {
    const results = [...Object.values(forms.functions ?? {}), ...Object.values(forms.wrappers ?? {})].map((run) =>
        normalize(run())
    );

    for (const result of results) {
        expect(result).toEqual(results[0]);
    }
};

/**
 * @summary Measures one form and logs its table.
 * @param title - The title of the table.
 * @param variants - The variants of the form.
 * @param time - Milliseconds every variant runs.
 * @returns The operations per second of every variant.
 */
const measure = async (title: string, variants: Variants, time: number): Promise<Map<string, number>> => {
    const bench = new Bench({ time, warmupTime: 50 });

    for (const [name, run] of Object.entries(variants)) {
        bench.add(name, run);
    }

    await bench.run();
    console.info(title);
    console.table(bench.table());

    const speeds = new Map<string, number>();

    for (const task of bench.tasks) {
        speeds.set(task.name, task.result?.hz ?? 0);
    }

    return speeds;
};

/**
 * @summary Finds where jext is slower than the best competitor of the same form.
 * @param form - The name of the form.
 * @param speeds - The operations per second of every variant.
 * @returns A sentence for the form, or nothing when jext keeps up.
 */
const lag = (form: string, speeds: Map<string, number>): string[] => {
    const jext = speeds.get('jext');
    const competitors = [...speeds].filter(([name]) => isCompetitor(name));

    if (jext === void 0 || competitors.length === 0) {
        return [];
    }

    const [best, bestSpeed] = competitors.reduce((left, right) => (right[1] > left[1] ? right : left));
    const keepsUp = jext >= bestSpeed * TOLERANCE;

    if (keepsUp) {
        return [];
    }

    const times = (bestSpeed / jext).toFixed(2);

    return [`${form}: ${best} is ${times}× faster (${Math.round(bestSpeed)} against ${Math.round(jext)} ops/sec)`];
};

/**
 * @summary Races jext against the libraries, form against the same form, and logs a table per form.
 * @description Functions race functions and wrappers race wrappers and pipes, so a bare function never meets a
 * wrapper. A library without the function simply has no variant. Before measuring, every variant must return the
 * same value.
 * @param title - What is measured, with the size: `chunk by 3, 1000`.
 * @param forms - The variants of each form.
 * @param options - How results are compared and how long each variant runs.
 * @returns One sentence per form where jext is more than 10% slower than the best competitor; empty when it is not.
 */
export const race = async (title: string, forms: Forms, options: RaceOptions = {}): Promise<string[]> => {
    const { normalize = (result: unknown) => result, time = 250 } = options;

    expectSameResults(forms, normalize);

    const lags: string[] = [];

    for (const [form, variants] of Object.entries(forms) as [string, Variants | undefined][]) {
        if (variants !== void 0) {
            lags.push(...lag(form, await measure(`${title} · ${form}`, variants, time)));
        }
    }

    return lags;
};
