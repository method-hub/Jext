import ky, { HTTPError } from 'ky';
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
        return parseProperties(await ky.get(`${API}/app.properties`).text());
    } catch (error) {
        // An error status: ky throws HTTPError with the response
        if (error instanceof HTTPError) {
            throw new Error(`${error.response.status} ${error.response.statusText}`, { cause: error });
        }

        throw error; // no response: the network, a timeout
    }
}
