import { http } from '@metapraxis/jext-http';
import { sse } from '@metapraxis/jext-http/sse';
import { API } from '../api';

// The core reads JSON and text; the sse plugin adds http.sse()
const api = http.extend({ use: [sse] });

export default async function run(): Promise<string[]> {
    const list: string[] = [];

    // After a drop jext waits, reconnects and sends Last-Event-ID with the id of the last event
    for await (const { data } of api.sse(`${API}/ticker`).reconnect({ retries: 1, delay: 100 })) {
        list.push(data);
    }

    return list;
}
