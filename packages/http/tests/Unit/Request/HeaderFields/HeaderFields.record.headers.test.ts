import { describe, expect, it } from 'vitest';
import HeaderFields from '@Http/Request/HeaderFields';

describe('HeaderFields.record should read Headers and pairs as new Headers() does', () => {
    it.each<[string, HeadersInit]>([
        ['Headers', new Headers({ 'X-Trace': '1' })],
        [
            'pairs with a name given twice',
            [
                ['X-Trace', '1'],
                ['x-trace', '2'],
            ],
        ],
    ])('when the headers are %s', (_name, headers) => {
        const record = HeaderFields.record(headers);

        expect(record['x-trace']).toMatch(/^1/);
        expect(Object.keys(record)).toEqual(['x-trace']);
    });
});
