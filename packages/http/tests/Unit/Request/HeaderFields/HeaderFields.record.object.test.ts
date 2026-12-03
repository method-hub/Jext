import { describe, expect, it } from 'vitest';
import HeaderFields from '@Http/Request/HeaderFields';

describe('HeaderFields.record should give a plain object with lower-case names', () => {
    it('when the headers are an object with an undefined value', () => {
        // eslint-disable-next-line no-undefined -- undefined is the input under test
        const headers = { 'X-Trace': '1', Authorization: undefined };

        const record = HeaderFields.record(headers);

        // eslint-disable-next-line no-undefined -- undefined is the input under test
        expect(record).toEqual({ 'x-trace': '1', authorization: undefined });
        expect(Object.hasOwn(record, 'authorization')).toBe(true);
    });
});
