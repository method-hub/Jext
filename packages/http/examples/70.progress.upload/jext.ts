import { http } from '@metapraxis/jext-http';
import { progress } from '@metapraxis/jext-http/progress';
import { API } from '../api';

// The core reads JSON and text; the progress plugin reports upload and download progress
const api = http.extend({ use: [progress] });

interface Upload {
    received: number;
    reported: boolean;
}

export default async function run(): Promise<Upload> {
    // The percent of each progress event, for a progress bar
    const percents: number[] = [];

    // With an upload listener jext sends the request through XMLHttpRequest
    const { data, error } = await api
        .post<{ received: number }>(`${API}/upload`)
        .body(new Uint8Array(64 * 1024))
        .onUploadProgress((report) => {
            percents.push(report.percent ?? 0);
        });

    if (error) {
        throw error;
    }

    return { received: data.received, reported: percents.length > 0 };
}
