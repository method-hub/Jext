import { describe, expect, it } from 'vitest';
import Kit from '@Http/Root/Kit';
import type { StandardSchema } from '@Http/Contract/StandardSchema';

describe('Kit.check should throw an HttpError that names the schema plugin', () => {
    it('when the schema plugin is not installed', () => {
        const kit = new Kit([]);
        const schema: StandardSchema = {
            '~standard': { version: 1, vendor: 'test', validate: (value) => ({ value }) },
        };

        const check = (): unknown => kit.check({ id: 1 }, schema, new Response('{"id":1}'));

        expect(check).toThrow('No plugin adds "schema"');
    });
});
