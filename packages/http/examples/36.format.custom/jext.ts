import { http } from '@metapraxis/jext-http';
import { decoder } from '@metapraxis/jext-http/decoder';
import { API } from '../api';

// A format of the application: one key=value per line, # starts a comment
const properties = decoder({
    name: 'properties',
    accepts: ({ contentType }) => contentType.startsWith('text/x-java-properties'),
    read: async (response): Promise<Record<string, string>> => {
        const lines = (await response.text()).split('\n').filter((line) => line.includes('=') && !line.startsWith('#'));

        return Object.fromEntries(
            lines.map((line) => [line.slice(0, line.indexOf('=')), line.slice(line.indexOf('=') + 1)])
        );
    },
});

// Every request of this client reads text/x-java-properties into an object
const api = http.extend({ use: [properties] });

export default async function run(): Promise<Record<string, string>> {
    const { data, error } = await api.get<Record<string, string>>(`${API}/app.properties`);

    if (error) {
        throw error;
    }

    return data;
}
