/* eslint-disable max-classes-per-file -- two classes without a name are the input under test */
import { describe, expect, it } from 'vitest';
import type { Decoder } from '@Http/Contract/Decoder';
import Root from '@Http/Root/Root';

describe('Root.add should keep the parsers of different classes', () => {
    it('when the classes have no name, as a minifier leaves them', () => {
        const csv: Decoder<string> = new (class {
            public parse(): boolean {
                return false;
            }

            public wrap(): Promise<string> {
                return Promise.resolve('csv');
            }
        })();
        const text: Decoder<string> = new (class {
            public parse(): boolean {
                return true;
            }

            public wrap(): Promise<string> {
                return Promise.resolve('text');
            }
        })();

        const root = new Root<string>().add(csv).add(text);

        expect([...root.parsers.values()]).toEqual([csv, text]);
    });
});
