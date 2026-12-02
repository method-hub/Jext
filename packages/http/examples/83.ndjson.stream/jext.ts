import { http } from '@metapraxis/jext-http';
import { ndjson } from '@metapraxis/jext-http/ndjson';
import { API } from '../api';

interface Log {
    level: string;
    message: string;
}

// The core reads JSON and text; the ndjson plugin adds http.ndjson()
const api = http.extend({ use: [ndjson] });

export default async function run(): Promise<string[]> {
    const list: string[] = [];

    for await (const { level, message } of api.ndjson<Log>(`${API}/logs`)) {
        list.push(`${level}: ${message}`);
    }

    return list;
}
