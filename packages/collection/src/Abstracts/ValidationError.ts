import type { StandardIssue } from '@Collection/Abstracts/StandardSchema';

/**
 * @summary The error of a value that did not pass the schema given to `validate()`.
 *
 * @description `validate()` does not throw it: it fails the chain with it, and `catch`, `result()` or the method that
 * ends the chain receive it. `issues` lists every problem the schema found, `value` holds the value that failed. The
 * message names the first issue with its path, for example `name: Expected string (and 1 more)`. The package exports
 * only `collection()`, so check the error by `name === 'ValidationError'` or by its `issues`.
 *
 * @example
 * const { error } = collection(input).validate(User).result();
 * error?.name; // 'ValidationError'
 *
 * @see tests/Unit/Abstracts/ValidationError
 */
export default class ValidationError extends Error {
    /** Every problem the schema found, with its path. */
    public readonly issues: ReadonlyArray<StandardIssue>;

    /** The value that did not pass the schema. */
    public readonly value: unknown;

    constructor(issues: ReadonlyArray<StandardIssue>, value: unknown) {
        super(ValidationError.describe(issues));
        this.name = 'ValidationError';
        this.issues = issues;
        this.value = value;
    }

    /**
     * @summary Builds the message from the first issue: its path, its message and how many issues follow.
     *
     * @param issues - The issues found by the schema.
     * @returns The message, e.g. `name: Expected string (and 1 more)`.
     */
    private static describe(issues: ReadonlyArray<StandardIssue>): string {
        const [first] = issues;

        if (!first) {
            return 'The value did not match the schema';
        }

        const path = (first.path ?? []).map((segment) => String(typeof segment === 'object' ? segment.key : segment));
        const where = path.length > 0 ? `${path.join('.')}: ` : '';
        const more = issues.length > 1 ? ` (and ${issues.length - 1} more)` : '';

        return `${where}${first.message}${more}`;
    }
}
