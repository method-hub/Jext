import { API } from '../api';

// A small reader of .properties: one key=value per line, # starts a comment
function parseProperties(text: string): Record<string, string> {
    const lines = text.split('\n').filter((line) => line.includes('=') && !line.startsWith('#'));

    return Object.fromEntries(
        lines.map((line) => [line.slice(0, line.indexOf('=')), line.slice(line.indexOf('=') + 1)])
    );
}

export default async function run(): Promise<Record<string, string>> {
    const response = await fetch(`${API}/app.properties`);

    if (!response.ok) {
        throw new Error(`${response.status} ${response.statusText}`);
    }

    return parseProperties(await response.text());
}
