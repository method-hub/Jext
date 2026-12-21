import { describe, expect, it } from 'vitest';
import StreamInit from '@Http/Request/StreamInit';

describe('StreamInit.failed should reject on the first next()', () => {
    it('with an HttpError of status 0 that keeps the cause', async () => {
        const cause = new Error('bad body');

        const rejection = StreamInit.failed<string>(cause).next();

        await expect(rejection).rejects.toMatchObject({ status: 0, cause });
    });
});
