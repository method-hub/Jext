import axios from 'axios';
import { API } from '../api';

// A small reader of .properties: one key=value per line, # starts a comment
function parseProperties(text: string): Record<string, string> {
    const lines = text.split('\n').filter((line) => line.includes('=') && !line.startsWith('#'));

    return Object.fromEntries(
        lines.map((line) => [line.slice(0, line.indexOf('=')), line.slice(line.indexOf('=') + 1)])
    );
}

// transformResponse replaces the parsing of axios for every response of this instance, whatever its Content-Type
const api = axios.create({ responseType: 'text', transformResponse: [(text: string) => parseProperties(text)] });

export default async function run(): Promise<Record<string, string>> {
    try {
        const { data } = await api.get<Record<string, string>>(`${API}/app.properties`);

        return data;
    } catch (error) {
        // An error status: the AxiosError carries the response
        if (axios.isAxiosError(error) && error.response) {
            throw new Error(`${error.response.status} ${error.response.statusText}`, { cause: error });
        }

        throw error; // no response: the network, a timeout
    }
}
