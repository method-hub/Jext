import { http } from '@metapraxis/jext-http';
import { binary } from '@metapraxis/jext-http/binary';
import { API } from '../api';

// The core reads JSON and text; the binary plugin decodes files and images as Blob or ArrayBuffer
const api = http.extend({ use: [binary] });

interface FileInfo {
    type: string;
    size: number;
}

export default async function run(): Promise<FileInfo> {
    const { data, error } = await api.get<Blob>(`${API}/logo.png`);

    if (error) {
        throw error;
    }

    return { type: data.type, size: data.size };
}
