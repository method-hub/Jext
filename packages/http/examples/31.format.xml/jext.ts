import { http } from '@metapraxis/jext-http';
import { xml } from '@metapraxis/jext-http/xml';
import { API } from '../api';

// The core reads JSON and text; the xml plugin parses XML
const api = http.extend({ use: [xml] });

interface Catalog {
    catalog: { book: { title: string; year: number }[] };
}

export default async function run(): Promise<string[]> {
    const { data, error } = await api.get<Catalog>(`${API}/books.xml`);

    if (error) {
        throw error;
    }

    return data.catalog.book.map((book) => book.title);
}
