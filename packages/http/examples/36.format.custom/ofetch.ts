import { FetchError, ofetch } from 'ofetch';
import { API } from '../api';

// A small reader of .properties: one key=value per line, # starts a comment
function parseProperties(text: string): Record<string, string> {
    const lines = text.split('\n').filter((line) => line.includes('=') && !line.startsWith('#'));

    return Object.fromEntries(
        lines.map((line) => [line.slice(0, line.indexOf('=')), line.slice(line.indexOf('=') + 1)])
    );
}

export default async function run(): Promise<Record<string, string>> {
    try {
        // parseResponse reads the text of the body, whatever its Content-Type
        return await ofetch<Record<string, string>>(`${API}/app.properties`, { parseResponse: parseProperties });
    } catch (error) {
        // An error status: ofetch throws FetchError with the response
        if (error instanceof FetchError && error.response) {
            throw new Error(`${error.response.status} ${error.response.statusText}`, { cause: error });
        }

        throw error; // no response: the network, a timeout
    }
}
