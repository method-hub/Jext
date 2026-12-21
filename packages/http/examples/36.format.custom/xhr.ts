import { API } from '../api';

// A small reader of .properties: one key=value per line, # starts a comment
function parseProperties(text: string): Record<string, string> {
    const lines = text.split('\n').filter((line) => line.includes('=') && !line.startsWith('#'));

    return Object.fromEntries(
        lines.map((line) => [line.slice(0, line.indexOf('=')), line.slice(line.indexOf('=') + 1)])
    );
}

export default function run(): Promise<Record<string, string>> {
    return new Promise((resolve, reject) => {
        const xhr = new XMLHttpRequest();

        xhr.open('GET', `${API}/app.properties`);

        xhr.onload = () => {
            if (xhr.status >= 200 && xhr.status < 300) {
                resolve(parseProperties(xhr.responseText));
            } else {
                reject(new Error(`${xhr.status} ${xhr.statusText}`));
            }
        };

        xhr.onerror = () => reject(new Error('Network error'));
        xhr.send();
    });
}
