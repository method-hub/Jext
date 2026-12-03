import { describe, expect, it, vi } from 'vitest';
import Kit from '@Http/Root/Kit';
import type { Extension } from '@Http/Contract/Extension';
import type { StandardSchema } from '@Http/Contract/StandardSchema';

describe('Kit.check should hand the data to the check of the plugin', () => {
    it('when the schema plugin is installed', async () => {
        const response = new Response('{"id":1}');
        const check = vi
            .fn<NonNullable<Extension['check']>>()
            .mockResolvedValue({ data: 'checked', error: null, response });
        const kit = new Kit([], [{ name: 'schema', check }]);
        const schema: StandardSchema = {
            '~standard': { version: 1, vendor: 'test', validate: (value) => ({ value }) },
        };

        const result = await kit.check({ id: 1 }, schema, response);

        expect(result).toEqual({ data: 'checked', error: null, response });
        expect(check).toHaveBeenCalledWith({ id: 1 }, schema, response);
    });
});
