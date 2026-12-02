import { http } from '@metapraxis/jext-http';
import { sse } from '@metapraxis/jext-http/sse';
import { API } from '../api';

// The core reads JSON and text; the sse plugin adds http.sse()
const api = http.extend({ use: [sse] });

export default async function run(): Promise<string[]> {
    const list: string[] = [];

    for await (const { data } of api.sse(`${API}/events`)) {
        list.push(data);
    }

    return list;
}
