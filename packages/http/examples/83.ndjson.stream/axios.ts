import axios from 'axios';
import { API } from '../api';

interface Log {
    level: string;
    message: string;
}

// A hand-written reader for the lesson: splits the body into lines as it arrives and parses each one
async function* read(body: ReadableStream<Uint8Array> | null): AsyncGenerator<Log, void, undefined> {
    // A response without a body has no lines
    if (!body) {
        return;
    }

    const reader = body.getReader();
    const decoder = new TextDecoder();
    let rest = '';

    for (let chunk = await reader.read(); !chunk.done; chunk = await reader.read()) {
        const lines = (rest + decoder.decode(chunk.value, { stream: true })).split('\n');

        rest = lines.pop() ?? '';
        yield* lines.filter((line) => line.trim() !== '').map((line) => JSON.parse(line) as Log);
    }

    if (rest.trim() !== '') {
        yield JSON.parse(rest) as Log;
    }
}

export default async function run(): Promise<string[]> {
    try {
        // In a browser axios gives a stream only through its fetch adapter
        const { data: body } = await axios.get<ReadableStream<Uint8Array>>(`${API}/logs`, {
            adapter: 'fetch',
            responseType: 'stream',
        });
        const list: string[] = [];

        for await (const { level, message } of read(body)) {
            list.push(`${level}: ${message}`);
        }

        return list;
    } catch (error) {
        // An error status: the AxiosError carries the response
        if (axios.isAxiosError(error) && error.response) {
            throw new Error(`${error.response.status} ${error.response.statusText}`, { cause: error });
        }

        throw error; // no response: the network, a timeout
    }
}
