import { describe, expect, it } from 'vitest';
import Kit from '@Http/Root/Kit';
import TextParser from '@Http/Parsers/TextParser';
import CsvParser from '@Http/Parsers/CsvParser';

describe('Kit.with should return the same kit', () => {
    it('when every plugin given is already installed', () => {
        const plugin = { name: 'csv', parsers: [{ decoder: new CsvParser(), rank: 90 }] };
        const kit = new Kit([{ decoder: new TextParser(), rank: 120 }]).with([plugin]);

        const same = kit.with([plugin, { ...plugin }]);

        expect(same).toBe(kit);
    });
});
