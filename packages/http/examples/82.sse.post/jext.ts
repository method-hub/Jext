import { http } from '@metapraxis/jext-http';
import { sse } from '@metapraxis/jext-http/sse';
import { API } from '../api';

// The core reads JSON and text; the sse plugin adds http.sse()
const api = http.extend({ use: [sse] });

interface Delta {
    text: string;
}

export default async function run(): Promise<string> {
    // A body makes the stream a POST; EventSource can send neither a body nor headers
    const chat = api.sse(`${API}/chat`).body({ prompt: 'Hello world' }).json<Delta>();
    let reply = '';

    for await (const { data } of chat) {
        reply += data.text;
    }

    return reply;
}
