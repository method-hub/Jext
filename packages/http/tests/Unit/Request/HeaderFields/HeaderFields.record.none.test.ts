import { describe, expect, it } from 'vitest';
import HeaderFields from '@Http/Request/HeaderFields';

describe('HeaderFields.record should give an empty object', () => {
    it('when there are no headers', () => {
        // eslint-disable-next-line no-undefined -- undefined is the input under test
        const record = HeaderFields.record(undefined);

        expect(record).toEqual({});
    });
});
