import { describe, expect, it } from 'vitest';
import Kit from '@Http/Root/Kit';
import TextParser from '@Http/Parsers/TextParser';

describe('Kit.pick should throw an HttpError that names the plugin to install', () => {
    it('when no installed decoder reads the format', () => {
        const kit = new Kit([{ decoder: new TextParser(), rank: 120, formats: ['text'] }]);
        const response = new Response('id\n1');

        const pick = (): Promise<unknown> => kit.pick(response, 'csv');

        expect(pick).toThrow('No plugin adds "csv": install it with http.extend({ use: [plugin] })');
    });
});
