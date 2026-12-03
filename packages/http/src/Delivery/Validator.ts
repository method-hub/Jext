import type { Result } from '@Http/Contract/Result';
import type { StandardSchema } from '@Http/Contract/StandardSchema';
import HttpError from '@Http/Error/HttpError';
import ValidationError from '@Http/Error/ValidationError';

/**
 * @summary Validates the decoded data of a 2xx response with a Standard Schema (the schema plugin).
 */
export default class Validator {
    /**
     * @summary Validates the data with the schema.
     *
     * @description Calls `schema['~standard'].validate()`, so any Standard Schema library works and none is
     * imported. Never throws: a schema that throws gives an `HttpError` with the thrown error as `cause`.
     *
     * @param data - The decoded data.
     * @param schema - The schema given to `.schema()`.
     * @param response - The response, for the result and the error.
     * @returns The validated data, a `ValidationError` with the issues, or an `HttpError` when the schema throws.
     * @see tests/Unit/Delivery/Validator
     */
    public static async check(data: unknown, schema: StandardSchema, response: Response): Promise<Result<unknown>> {
        const failure = { status: response.status, response, data: null };

        try {
            const outcome = await schema['~standard'].validate(data);

            if ('value' in outcome && !outcome.issues) {
                return { data: outcome.value, error: null, response };
            }

            return { data: null, error: new ValidationError(outcome.issues, data, failure) };
        } catch (cause: unknown) {
            return {
                data: null,
                error: new HttpError('The schema could not validate the response', { ...failure, cause }),
            };
        }
    }
}
