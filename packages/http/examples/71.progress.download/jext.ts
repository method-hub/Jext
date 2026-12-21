import { http } from '@metapraxis/jext-http';
import { progress } from '@metapraxis/jext-http/progress';
import { binary } from '@metapraxis/jext-http/binary';
import { API } from '../api';

// The core reads JSON and text: progress reports the download, binary decodes it as an ArrayBuffer
const api = http.extend({ use: [progress, binary] });

interface Download {
    size: number;
    percent: number;
}

export default async function run(): Promise<Download> {
    let percent = 0;

    const { data, error } = await api
        .get(`${API}/download`)
        .as('arrayBuffer')
        .onDownloadProgress((report) => {
            percent = report.percent ?? 0;
        });

    if (error) {
        throw error;
    }

    return { size: data.byteLength, percent };
}
