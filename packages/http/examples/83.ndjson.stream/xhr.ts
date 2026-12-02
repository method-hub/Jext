import { API } from '../api';

interface Log {
    level: string;
    message: string;
}

// XMLHttpRequest has no stream: responseText grows while the response arrives, each progress parses the new lines
function listen(xhr: XMLHttpRequest, onLine: (log: Log) => void): (end: boolean) => void {
    let offset = 0;

    return (end) => {
        const lines = xhr.responseText.slice(offset).split('\n');
        // Until the response ends, the last part may be an unfinished line: it waits for the next progress
        const unfinished = end ? '' : (lines.pop() ?? '');

        offset = xhr.responseText.length - unfinished.length;
        lines.filter((line) => line.trim() !== '').forEach((line) => onLine(JSON.parse(line) as Log));
    };
}

export default function run(): Promise<string[]> {
    const list: string[] = [];

    return new Promise((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        const take = listen(xhr, ({ level, message }) => list.push(`${level}: ${message}`));

        xhr.open('GET', `${API}/logs`);
        xhr.onprogress = () => take(false);

        xhr.onload = () => {
            if (xhr.status < 200 || xhr.status >= 300) {
                reject(new Error(`${xhr.status} ${xhr.statusText}`));

                return;
            }

            take(true);
            resolve(list);
        };

        xhr.onerror = () => reject(new Error('Network error'));
        xhr.send();
    });
}
