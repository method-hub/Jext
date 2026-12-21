import { http } from '@metapraxis/jext-http';
import { html } from '@metapraxis/jext-http/html';
import { API } from '../api';

// The core reads JSON and text; the html plugin parses HTML into a Document
const api = http.extend({ use: [html] });

export default async function run(): Promise<string> {
    const { data: page, error } = await api.get<Document>(`${API}/about.html`);

    if (error) {
        throw error;
    }

    return page.querySelector('h1')?.textContent ?? '';
}
