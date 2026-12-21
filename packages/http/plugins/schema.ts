import type { Extension } from '@Http/Contract/Extension';
import type { Plugin } from '@Http/Contract/Plugin';
import Validator from '@Http/Delivery/Validator';

const extension: Extension = {
    name: 'schema',
    check: (data, schema, response) => Validator.check(data, schema, response),
};

/**
 * @summary Validates the decoded data with any Standard Schema (Zod, Valibot, ArkType…); adds `.schema()` and the
 * `schema` option.
 *
 * @description A mismatch gives a `ValidationError` with the issues in the result, nothing is thrown. No schema
 * library is imported: the schema object brings its own `validate()`.
 *
 * @example
 * import { schema } from '@metapraxis/jext-http/schema';
 *
 * const api = http.extend({ use: [schema] });
 * const { data: user, error } = await api.get('/api/users/1').schema(User); // typed by the schema
 */
export const schema: Plugin<'schema'> = extension;
