import { API } from '../api';

interface User {
    id: number;
    name: string;
    email: string;
    role: string;
}

interface Page {
    names: string[];
    total: number;
}

export default function run(): Promise<Page> {
    return new Promise((resolve, reject) => {
        const xhr = new XMLHttpRequest();

        xhr.open('GET', `${API}/users?limit=2`);
        xhr.responseType = 'json';

        xhr.onload = () => {
            if (xhr.status >= 200 && xhr.status < 300) {
                const users = xhr.response as User[];
                const total = Number(xhr.getResponseHeader('X-Total-Count'));

                resolve({ names: users.map((user) => user.name), total });
            } else {
                reject(new Error(`${xhr.status} ${xhr.statusText}`));
            }
        };

        xhr.onerror = () => reject(new Error('Network error'));
        xhr.send();
    });
}
