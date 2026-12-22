// @ts-check
/**
 * Collects the documentation of the repository into website/.content, where VitePress reads it.
 *
 *   node scripts/collect.mjs           copy the pages, rewrite their links, write the indexes and sidebars
 *   node scripts/collect.mjs --check   only check that every package has its documents in en and ru
 *
 * Nothing is written into the packages: the markdown stays where it is and keeps working on GitHub. The TypeDoc
 * reference (`npm run api`) is generated into .content/api/<pkg>/reference before this script runs.
 */
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { branch, packages, repository } from '../site.config.mjs';

const WEBSITE = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const ROOT = resolve(WEBSITE, '..');
const OUT = join(WEBSITE, '.content');
const GITHUB = `https://github.com/${repository}`;

/** An absolute link to a file of this repository on GitHub, at any branch; the group is the path with its anchor. */
const OWN_FILE = new RegExp(`^${GITHUB.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&')}/blob/[^/]+/(.+)$`, 'i');

/** The variants of every lesson, in the order of the tabs: file name in the lesson folder → tab label. */
const VARIANTS = {
    jext: 'jext',
    fetch: 'fetch',
    xhr: 'XMLHttpRequest',
    axios: 'axios',
    ky: 'ky',
    ofetch: 'ofetch',
};

/** The line of a lesson text that the tabs replace; only a line of its own counts. */
const MARKER = '<!-- @variants -->';

/** @typedef {{ source: string, route: string, lang: 'en' | 'ru', title?: string }} Page */

/** Words of the generated pages and sidebars. */
const WORDS = {
    en: {
        api: 'API',
        apiLead: 'Packages for people who use Jext: what each one does, how to start and the reference of every method.',
        dev: 'Development',
        devLead: 'For people who work on Jext: how the repository and every package are built, and why.',
        repo: 'Repository',
        repoSummary: 'The monorepo: layout, aliases, tests, builds, JSDoc and the decisions behind them.',
        overview: 'Overview',
        guide: 'Lessons',
        reference: 'API reference',
        architecture: 'Architecture',
        contributing: 'Contributing',
        releasing: 'Releases and CI/CD',
        testing: 'Tests',
        adr: 'Decisions (ADR)',
        spec: 'Specification',
    },
    ru: {
        api: 'API',
        apiLead: 'Пакеты для тех, кто пользуется Jext: что делает каждый, как начать и справочник всех методов.',
        dev: 'Разработка',
        devLead: 'Для тех, кто работает над Jext: как устроены репозиторий и каждый пакет и почему.',
        repo: 'Репозиторий',
        repoSummary: 'Монорепозиторий: структура, алиасы, тесты, сборка, JSDoc и решения, которые за ними стоят.',
        overview: 'Обзор',
        guide: 'Уроки',
        reference: 'Справочник API (EN)',
        architecture: 'Архитектура',
        contributing: 'Участие в проекте',
        releasing: 'Релизы и CI/CD',
        testing: 'Тесты',
        adr: 'Решения (ADR)',
        spec: 'Спецификация',
    },
};

/**
 * @summary The files every listed package must have, in both languages where a language applies.
 *
 * @param {string} pkg - The folder name in `packages/`.
 * @returns {string[]} Paths relative to the repository root.
 */
function required(pkg) {
    const dir = `packages/${pkg}`;

    return [
        `${dir}/index.ts`,
        `${dir}/README.md`,
        `${dir}/RUADME.md`,
        `${dir}/docs/en/README.md`,
        `${dir}/docs/ru/README.md`,
        `${dir}/adr/en/README.md`,
        `${dir}/adr/ru/README.md`,
        `${dir}/spec/en/README.md`,
        `${dir}/spec/ru/README.md`,
    ];
}

/**
 * @summary The markdown file names of a folder, sorted.
 *
 * @param {string} dir - A folder relative to the repository root.
 * @returns {string[]} The names, empty when the folder does not exist.
 */
function markdown(dir) {
    const abs = join(ROOT, dir);

    return existsSync(abs) ? readdirSync(abs).filter((name) => name.endsWith('.md')).sort() : [];
}

/**
 * @summary The markdown files of a folder and its subfolders.
 *
 * @param {string} dir - The folder relative to the repository root.
 * @returns {string[]} The paths relative to `dir` (`formats/HTTP-FMT-03.md`), sorted; empty when it is missing.
 */
function tree(dir) {
    const abs = join(ROOT, dir);

    if (!existsSync(abs)) {
        return [];
    }

    return readdirSync(abs, { recursive: true, encoding: 'utf8' })
        .filter((name) => name.endsWith('.md'))
        .map((name) => name.split('\\').join('/'))
        .sort();
}

/**
 * @summary Checks that the indexes of a specification match its files, in one language.
 *
 * @description Each area is a folder with a `README.md` whose table lists every requirement file of the folder with
 * its title, level and status; the `README.md` of the specification lists every area with the number of its
 * requirements and of those done. A requirement file starts with `# <id>. <title>` and has the line
 * `` `<level>` · <status> ``.
 *
 * @param {string} dir - The folder of one language, relative to the repository root (`packages/http/spec/en`).
 * @param {string} done - The word of the status done in that language.
 * @returns {string[]} The problems found.
 */
function checkSpec(dir, done) {
    const problems = [];
    const root = read(`${dir}/README.md`);
    const listed = [...root.matchAll(/^\| \[([A-Z]+-[A-Z]+)\]\(([\w-]+)\/README\.md\) \| [^|]+ \| (\d+) \| (\d+) \|$/gm)];
    const folders = readdirSync(join(ROOT, dir), { withFileTypes: true })
        .filter((entry) => entry.isDirectory())
        .map((entry) => entry.name);

    folders
        .filter((folder) => !listed.some((row) => row[2] === folder))
        .forEach((folder) => problems.push(`${dir}/README.md does not list the area ${folder}/`));

    for (const [, code, folder, count, finished] of listed) {
        if (!existsSync(join(ROOT, dir, folder, 'README.md'))) {
            problems.push(`${dir}/${folder}/README.md is missing`);
            continue;
        }

        const index = read(`${dir}/${folder}/README.md`);
        const rows = [...index.matchAll(/^\| \[([A-Z]+-[A-Z]+-\d+)\]\(\1\.md\) \| (.+?) \| (`\w+`) \| (.+?) \|$/gm)];
        const files = markdown(`${dir}/${folder}`).filter((name) => name !== 'README.md');

        files
            .filter((name) => !rows.some((row) => `${row[1]}.md` === name))
            .forEach((name) => problems.push(`${dir}/${folder}/README.md does not list ${name}`));

        for (const [, id, title, level, status] of rows) {
            if (!id.startsWith(`${code}-`)) {
                problems.push(`${dir}/${folder}/README.md: ${id} does not belong to ${code}`);
            }

            if (!files.includes(`${id}.md`)) {
                problems.push(`${dir}/${folder}/${id}.md is missing`);
                continue;
            }

            const text = read(`${dir}/${folder}/${id}.md`);

            if (!text.startsWith(`# ${id}. ${title}\n`)) {
                problems.push(`${dir}/${folder}/${id}.md: the heading is not "# ${id}. ${title}" as in the index`);
            }

            if (!text.includes(`\n${level} · ${status}\n`)) {
                problems.push(`${dir}/${folder}/${id}.md: the level and status are not "${level} · ${status}" as in the index`);
            }
        }

        const real = rows.filter((row) => row[4] === `\`${done}\``).length;

        if (Number(count) !== rows.length || Number(finished) !== real) {
            problems.push(`${dir}/README.md: ${code} has ${rows.length} requirements, ${real} ${done}; the index says ${count}, ${finished}`);
        }
    }

    return problems;
}

/**
 * @summary Checks that each package has its documents and that every `en/` folder of the docs and the ADRs has the
 * same files as its `ru/` folder.
 *
 * @returns {string[]} The problems found, empty when there are none.
 */
function check() {
    const problems = packages.flatMap((pkg) =>
        required(pkg)
            .filter((path) => !existsSync(join(ROOT, path)))
            .map((path) => `packages/${pkg}: ${path} is missing`)
    );
    const pairs = [
        '.github/docs',
        '.github/docs/adr',
        '.github/docs/spec',
        ...packages.flatMap((pkg) => [`packages/${pkg}/docs`, `packages/${pkg}/adr`, `packages/${pkg}/spec`]),
    ];

    for (const dir of pairs) {
        const en = tree(`${dir}/en`);
        const ru = tree(`${dir}/ru`);

        en.filter((name) => !ru.includes(name)).forEach((name) => problems.push(`${dir}/ru/${name} is missing`));
        ru.filter((name) => !en.includes(name)).forEach((name) => problems.push(`${dir}/en/${name} is missing`));
    }

    for (const dir of ['.github/docs/spec', ...packages.map((pkg) => `packages/${pkg}/spec`)]) {
        problems.push(...checkSpec(`${dir}/en`, 'done'), ...checkSpec(`${dir}/ru`, 'сделано'));
    }

    packages.forEach((pkg) => problems.push(...checkLessons(pkg)));
    readdirSync(join(ROOT, 'packages')).forEach((pkg) => problems.push(...checkSee(pkg)));

    return problems;
}

/**
 * @summary Checks that every `@see tests/…` in the sources of a package names a folder of tests that exists.
 *
 * @description A function or method ends its JSDoc with `@see <folder of its tests>`, a path from the package root
 * (AGENTS.md › Code conventions). The path is plain text, so nothing else would notice when the tests move.
 *
 * @param {string} pkg - The folder name in `packages/`.
 * @returns {string[]} The problems found, empty when there are none.
 */
function checkSee(pkg) {
    const base = `packages/${pkg}`;
    const files = ['index.ts', 'src', 'plugins']
        .filter((path) => existsSync(join(ROOT, base, path)))
        .flatMap((path) => (statSync(join(ROOT, base, path)).isDirectory() ? sources(`${base}/${path}`) : [`${base}/${path}`]));

    return files.flatMap((file) =>
        [...read(file).matchAll(/@see\s+(?<path>tests\/\S+)/g)]
            .map((match) => match.groups?.path ?? '')
            .filter((path) => !statSafe(`${base}/${path}`)?.isDirectory())
            .map((path) => `${file}: @see ${path} is not a folder of ${base}`)
    );
}

/**
 * @summary Every `.ts` file under a folder, at any depth.
 *
 * @param {string} dir - The folder, relative to the repository root.
 * @returns {string[]} The paths relative to the repository root.
 */
function sources(dir) {
    return readdirSync(join(ROOT, dir), { withFileTypes: true }).flatMap((entry) => {
        const path = `${dir}/${entry.name}`;

        return entry.isDirectory() ? sources(path) : entry.name.endsWith('.ts') ? [path] : [];
    });
}

/**
 * @summary The lesson folders of a package: `examples/NN.<subject>.<case>`.
 *
 * @param {string} pkg - The folder name in `packages/`.
 * @returns {string[]} The folder names, sorted; empty when the package has no lessons.
 */
function lessons(pkg) {
    const dir = join(ROOT, `packages/${pkg}/examples`);

    return existsSync(dir) ? readdirSync(dir).filter((name) => /^\d{2}\./.test(name)).sort() : [];
}

/**
 * @summary Checks every lesson: both texts with the tabs marker, the six variants, its feature test and its line in
 * both indexes.
 *
 * @param {string} pkg - The folder name in `packages/`.
 * @returns {string[]} The problems found.
 */
function checkLessons(pkg) {
    const dir = `packages/${pkg}/examples`;
    const problems = [];
    const folders = lessons(pkg);

    if (folders.length === 0) {
        return problems;
    }

    const indexes = ['README.md', 'RUADME.md'].map((name) => (existsSync(join(ROOT, dir, name)) ? read(`${dir}/${name}`) : ''));

    for (const folder of folders) {
        const files = [...Object.keys(VARIANTS).map((name) => `${name}.ts`), 'en.md', 'ru.md'];
        const test = `packages/${pkg}/tests/Feature/Examples/Examples.${folder.replace(/^\d+\./, '')}.test.ts`;

        files.filter((name) => !existsSync(join(ROOT, dir, folder, name))).forEach((name) => problems.push(`${dir}/${folder}/${name} is missing`));
        ['en.md', 'ru.md']
            .filter((name) => existsSync(join(ROOT, dir, folder, name)) && !read(`${dir}/${folder}/${name}`).includes(`\n${MARKER}\n`))
            .forEach((name) => problems.push(`${dir}/${folder}/${name} has no ${MARKER} line`));
        [test].filter((path) => !existsSync(join(ROOT, path))).forEach((path) => problems.push(`${path} is missing`));
        [`${folder}/en.md`, `${folder}/ru.md`].forEach((link, at) => {
            if (!indexes[at].includes(`](${link})`)) {
                problems.push(`${dir}/${at === 0 ? 'README' : 'RUADME'}.md does not link ${link}`);
            }
        });
    }

    return problems;
}

/**
 * @summary The pages of the lessons: `examples/README.md` and `RUADME.md` are the indexes, every lesson a page.
 *
 * @param {string} pkg - The folder name in `packages/`.
 * @returns {Page[]} The pages; empty when the package has no lessons.
 */
function guide(pkg) {
    const dir = `packages/${pkg}/examples`;

    if (lessons(pkg).length === 0) {
        return [];
    }

    return [
        { source: `${dir}/README.md`, route: `api/${pkg}/guide/index.md`, lang: 'en' },
        { source: `${dir}/RUADME.md`, route: `ru/api/${pkg}/guide/index.md`, lang: 'ru' },
        ...lessons(pkg).flatMap((folder) => {
            // Dots in a route would look like a file extension to the web server
            const slug = folder.replace(/\./g, '-');

            return /** @type {Page[]} */ ([
                { source: `${dir}/${folder}/en.md`, route: `api/${pkg}/guide/${slug}.md`, lang: 'en' },
                { source: `${dir}/${folder}/ru.md`, route: `ru/api/${pkg}/guide/${slug}.md`, lang: 'ru' },
            ]);
        }),
    ];
}

/**
 * @summary The six variants of a lesson as a VitePress `code-group`: one tab per tool.
 *
 * @param {string} folder - The lesson folder relative to the repository root.
 * @returns {string} The markdown of the tabs.
 */
function tabs(folder) {
    const blocks = Object.entries(VARIANTS).map(([name, label]) => {
        const code = read(`${folder}/${name}.ts`).trimEnd();

        return `\`\`\`ts [${label}]\n${code}\n\`\`\``;
    });

    return ['::: code-group', ...blocks, ':::'].join('\n\n');
}

/**
 * @summary Lists every page taken from the repository with the route it gets on the site.
 *
 * @returns {Page[]} The pages.
 */
function pages() {
    /** @type {Page[]} */
    const list = [
        { source: '.github/docs/en/README.md', route: 'index.md', lang: 'en' },
        { source: '.github/docs/ru/README.md', route: 'ru/index.md', lang: 'ru' },
        { source: '.github/docs/en/ARCHITECTURE.md', route: 'dev/repo/index.md', lang: 'en' },
        { source: '.github/docs/ru/ARCHITECTURE.md', route: 'ru/dev/repo/index.md', lang: 'ru' },
        { source: '.github/docs/en/CONTRIBUTING.md', route: 'dev/repo/contributing.md', lang: 'en' },
        { source: '.github/docs/ru/CONTRIBUTING.md', route: 'ru/dev/repo/contributing.md', lang: 'ru' },
        { source: '.github/docs/en/RELEASING.md', route: 'dev/repo/releasing.md', lang: 'en' },
        { source: '.github/docs/ru/RELEASING.md', route: 'ru/dev/repo/releasing.md', lang: 'ru' },
        { source: '.github/docs/en/TESTING.md', route: 'dev/repo/testing.md', lang: 'en' },
        { source: '.github/docs/ru/TESTING.md', route: 'ru/dev/repo/testing.md', lang: 'ru' },
        { source: '.github/docs/en/SKILLS.md', route: 'skills.md', lang: 'en' },
        { source: '.github/docs/ru/SKILLS.md', route: 'ru/skills.md', lang: 'ru' },
        ...adr('.github/docs/adr', 'dev/repo/adr'),
        ...spec('.github/docs/spec', 'dev/repo/spec'),
    ];

    for (const pkg of packages) {
        const dir = `packages/${pkg}`;

        list.push(
            { source: `${dir}/README.md`, route: `api/${pkg}/index.md`, lang: 'en' },
            { source: `${dir}/RUADME.md`, route: `ru/api/${pkg}/index.md`, lang: 'ru' },
            ...adr(`${dir}/docs`, `dev/${pkg}`),
            ...adr(`${dir}/adr`, `dev/${pkg}/adr`),
            ...spec(`${dir}/spec`, `dev/${pkg}/spec`),
            ...guide(pkg)
        );
    }

    return list.map((page) => ({ ...page, title: title(read(page.source)) }));
}

/**
 * @summary The pages of a specification in both languages: its index, the index of every area and every requirement,
 * under the same folders as in the repository.
 *
 * @param {string} dir - The folder relative to the repository root, the one that holds `en/` and `ru/`.
 * @param {string} route - The route of the English folder on the site.
 * @returns {Page[]} The pages.
 */
function spec(dir, route) {
    return /** @type {const} */ (['en', 'ru']).flatMap((lang) =>
        tree(`${dir}/${lang}`).map((name) => ({
            source: `${dir}/${lang}/${name}`,
            route: `${lang === 'en' ? '' : 'ru/'}${route}/${name.replace(/(?:^|(?<=\/))README\.md$/, 'index.md')}`,
            lang,
        }))
    );
}

/**
 * @summary The pages of a flat folder in both languages (the ADRs, the chapters of a package architecture): `en/` under
 * the route, `ru/` under `ru/` + the route. Its `README.md` becomes the index, every other file keeps its name.
 *
 * @param {string} dir - The folder relative to the repository root, the one that holds `en/` and `ru/`.
 * @param {string} route - The route of the English folder on the site.
 * @returns {Page[]} The pages.
 */
function adr(dir, route) {
    return /** @type {const} */ (['en', 'ru']).flatMap((lang) =>
        markdown(`${dir}/${lang}`).map((name) => ({
            source: `${dir}/${lang}/${name}`,
            route: `${lang === 'en' ? '' : 'ru/'}${route}/${name === 'README.md' ? 'index.md' : name}`,
            lang,
        }))
    );
}

/**
 * @summary Reads a file of the repository with LF line ends.
 *
 * @description A checkout on Windows may have CRLF line ends; every check and replacement here expects `\n`.
 *
 * @param {string} path - The path relative to the repository root.
 * @returns {string} The text.
 */
function read(path) {
    return readFileSync(join(ROOT, path), 'utf8').replaceAll('\r\n', '\n');
}

/**
 * @summary The text of the first `#` heading.
 *
 * @param {string} text - Markdown.
 * @returns {string} The heading, empty when there is none.
 */
function title(text) {
    return /^# (?<heading>.+)$/m.exec(text)?.groups?.heading.trim() ?? '';
}

/**
 * @summary The first paragraph after the first heading, joined into one line, without links.
 *
 * @param {string} text - Markdown.
 * @returns {string} The paragraph.
 */
function lead(text) {
    const body = text.replace(/^# .+$/m, '').trim();
    const paragraph = body.split(/\n\s*\n/).find((block) => !block.startsWith('[') && !block.startsWith('```'));

    // Links are dropped: they are relative to the source file, not to the index page
    return (paragraph ?? '')
        .replace(/\[(?<text>[^\]]*)\]\([^)]*\)/g, '$<text>')
        .replace(/\s*\n\s*/g, ' ')
        .trim();
}

/**
 * @summary Rewrites the relative links of a page: a collected page becomes its route, any other file a GitHub link.
 *
 * @description The line that links to the other language is dropped, because the site has a language switch.
 * A link to a missing file is left as it is, so the VitePress build reports it as a dead link. An absolute GitHub
 * link to a file of this repository (a package README links that way, so it works on npm) becomes the route of the
 * page when the file is collected, and stays as it is otherwise.
 *
 * @param {Page} page - The page.
 * @param {Map<string, string>} routes - Source path → route of every collected page.
 * @returns {string} The rewritten markdown.
 */
function rewrite(page, routes) {
    const from = dirname(page.source);
    const text = read(page.source)
        .replace(/^\[(?:Русская версия|English version)\]\([^)]*\)\n\n?/m, '')
        .replace(new RegExp(`^${MARKER}$`, 'm'), () => tabs(from));

    return text.replace(/(?<prefix>!?\[[^\]]*\]\()(?<target>[^)\s]+)\)/g, (match, prefix, target) => {
        const own = OWN_FILE.exec(target);

        if (own) {
            const [path, anchor] = own[1].split('#');
            const route = routes.get(decodeURI(path));

            return route ? `${prefix}${link(route)}${anchor ? `#${anchor}` : ''})` : match;
        }

        if (/^(?:[a-z]+:|#|\/)/i.test(target)) {
            return match;
        }

        const [path, anchor] = target.split('#');
        const file = relative(ROOT, resolve(ROOT, from, path)).replace(/\/$/, '');
        const hash = anchor ? `#${anchor}` : '';
        const route = routes.get(file) ?? (statSafe(file)?.isDirectory() ? routes.get(`${file}/README.md`) : null);

        if (route) {
            return `${prefix}${link(route)}${hash})`;
        }

        if (!statSafe(file)) {
            return match;
        }

        const kind = statSafe(file)?.isDirectory() ? 'tree' : prefix.startsWith('!') ? 'raw' : 'blob';
        return `${prefix}${GITHUB}/${kind}/${branch}/${file}${hash})`;
    });
}

/**
 * @summary `fs.statSync` that returns `null` for a missing path.
 *
 * @param {string} path - The path relative to the repository root.
 * @returns {import('node:fs').Stats | null} The stats.
 */
function statSafe(path) {
    try {
        return statSync(join(ROOT, path));
    } catch {
        return null;
    }
}

/**
 * @summary The site link of a route: `dev/http/index.md` → `/dev/http/`, `dev/http/adr/0001-x.md` → `/dev/http/adr/0001-x`.
 *
 * @param {string} route - The route of a page.
 * @returns {string} The link.
 */
function link(route) {
    return `/${route.replace(/(?:^|\/)index\.md$/, '/').replace(/\.md$/, '')}`.replace(/\/+/g, '/');
}

/**
 * @summary Writes a file into `.content`, creating its folder.
 *
 * @param {string} route - The path inside `.content`.
 * @param {string} text - The content.
 */
function write(route, text) {
    const file = join(OUT, route);

    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, text);
}

/**
 * @summary The home page: a hero with links to both sections, then the philosophy from `.github/docs/<lang>/README.md`.
 *
 * @param {'en' | 'ru'} lang - The language.
 * @param {string} body - The rewritten README.
 * @returns {string} The page.
 */
function home(lang, body) {
    const words = WORDS[lang];
    const prefix = lang === 'en' ? '' : '/ru';

    return [
        '---',
        'layout: home',
        'hero:',
        '  name: Jext',
        `  tagline: "${lang === 'en' ? 'Strictly typed utilities for web development' : 'Строго типизированные утилиты для веб-разработки'}"`,
        '  actions:',
        `    - { theme: brand, text: "${words.api}", link: "${prefix}/api/" }`,
        `    - { theme: alt, text: "${words.dev}", link: "${prefix}/dev/" }`,
        '---',
        '',
        body,
    ].join('\n');
}

/**
 * @summary The index of a section: one entry per package, with the first paragraph of its document.
 *
 * @param {'en' | 'ru'} lang - The language.
 * @param {'api' | 'dev'} section - The section.
 * @returns {string} The page.
 */
function index(lang, section) {
    const words = WORDS[lang];
    const prefix = lang === 'en' ? '' : '/ru';
    const entries = packages.map((pkg) => {
        const source =
            section === 'api'
                ? `packages/${pkg}/${lang === 'en' ? 'README' : 'RUADME'}.md`
                : `packages/${pkg}/docs/${lang}/README.md`;
        const name = JSON.parse(read(`packages/${pkg}/package.json`)).name;

        return `## [${name}](${prefix}/${section}/${pkg}/)\n\n${lead(read(source))}`;
    });
    const repo = `## [${words.repo}](${prefix}/dev/repo/)\n\n${words.repoSummary}`;

    return [`# ${words[section]}`, words[`${section}Lead`], ...(section === 'dev' ? [repo] : []), ...entries].join('\n\n') + '\n';
}

/**
 * @summary The sidebars of every section, keyed by path prefix, for `.vitepress/config.mts`.
 *
 * @param {Page[]} list - The collected pages.
 * @returns {Record<string, unknown[]>} The sidebars.
 */
function sidebars(list) {
    /** @type {Record<string, unknown[]>} */
    const result = {};

    for (const lang of /** @type {const} */ (['en', 'ru'])) {
        const words = WORDS[lang];
        const prefix = lang === 'en' ? '' : '/ru';
        const records = (/** @type {string} */ route) =>
            list
                .filter((page) => page.route.startsWith(`${lang === 'en' ? '' : 'ru/'}${route}/`))
                .filter((page) => !page.route.endsWith('index.md'))
                .map((page) => ({ text: page.title, link: link(page.route) }));
        // A sidebar shows text, not markdown: `.as()` would keep its backticks
        const plain = (/** @type {string | undefined} */ text) => (text ?? '').replace(/`/g, '');
        // The chapters of a package architecture, in the order of the list in its docs/<lang>/README.md
        const chapters = (/** @type {string} */ pkg) => {
            const index = read(`packages/${pkg}/docs/${lang}/README.md`);

            return [...index.matchAll(/^- \[[^\]]+\]\(([\w-]+)\.md\)$/gm)].flatMap(([, name]) => {
                const page = list.find((item) => item.source === `packages/${pkg}/docs/${lang}/${name}.md`);
                return page ? [{ text: plain(page.title), link: link(page.route) }] : [];
            });
        };
        // A specification: one collapsed group per area (its index) in the order of the top index, with the
        // requirements inside
        const areas = (/** @type {string} */ route) => {
            const base = `${lang === 'en' ? '' : 'ru/'}${route}/`;
            const top = list.find((page) => page.route === `${base}index.md`);
            const order = top ? read(top.source) : '';
            const position = (/** @type {Page} */ page) =>
                order.indexOf(`](${dirname(page.route).slice(base.length)}/README.md)`);

            return list
                .filter((page) => page.route.startsWith(base) && /^[^/]+\/index\.md$/.test(page.route.slice(base.length)))
                .sort((a, b) => position(a) - position(b))
                .map((area) => ({
                    text: plain(area.title),
                    link: link(area.route),
                    collapsed: true,
                    items: list
                        .filter((page) => dirname(page.route) === dirname(area.route) && page !== area)
                        .map((page) => ({ text: plain(page.title), link: link(page.route) })),
                }));
        };

        for (const pkg of packages) {
            const reference = JSON.parse(readFileSync(join(OUT, `api/${pkg}/reference/typedoc-sidebar.json`), 'utf8'));

            result[`${prefix}/api/${pkg}/`] = [
                { text: words.overview, link: `${prefix}/api/${pkg}/` },
                ...lessonsSidebar(pkg, lang),
                { text: words.reference, link: `/api/${pkg}/reference/`, collapsed: false, items: reference },
            ];
            result[`${prefix}/dev/${pkg}/`] = [
                { text: words.architecture, link: `${prefix}/dev/${pkg}/`, collapsed: false, items: chapters(pkg) },
                { text: words.spec, link: `${prefix}/dev/${pkg}/spec/`, collapsed: true, items: areas(`dev/${pkg}/spec`) },
                { text: words.adr, link: `${prefix}/dev/${pkg}/adr/`, collapsed: true, items: records(`dev/${pkg}/adr`) },
            ];
        }

        result[`${prefix}/dev/repo/`] = [
            { text: words.architecture, link: `${prefix}/dev/repo/` },
            { text: words.contributing, link: `${prefix}/dev/repo/contributing` },
            { text: words.releasing, link: `${prefix}/dev/repo/releasing` },
            { text: words.testing, link: `${prefix}/dev/repo/testing` },
            { text: words.spec, link: `${prefix}/dev/repo/spec/`, collapsed: true, items: areas('dev/repo/spec') },
            { text: words.adr, link: `${prefix}/dev/repo/adr/`, collapsed: true, items: records('dev/repo/adr') },
        ];
    }

    return result;
}

/**
 * @summary The lessons group of a package sidebar, with the sections and titles of `examples/README.md` (or
 * `RUADME.md`).
 *
 * @param {string} pkg - The folder name in `packages/`.
 * @param {'en' | 'ru'} lang - The language.
 * @returns {unknown[]} One group, or none when the package has no lessons.
 */
function lessonsSidebar(pkg, lang) {
    if (lessons(pkg).length === 0) {
        return [];
    }

    const prefix = lang === 'en' ? '' : '/ru';
    const text = read(`packages/${pkg}/examples/${lang === 'en' ? 'README' : 'RUADME'}.md`);
    const sections = text
        .split(/^## /m)
        .slice(1)
        .map((section) => ({
            text: section.split('\n')[0].trim(),
            items: [...section.matchAll(/^- \[(?<title>[^\]]+)\]\((?<folder>\d{2}\.[^/]+)\/(?:en|ru)\.md\)/gm)].map((match) => ({
                text: match.groups?.title,
                link: `${prefix}/api/${pkg}/guide/${match.groups?.folder.replace(/\./g, '-')}`,
            })),
        }))
        .filter((section) => section.items.length > 0);

    return [{ text: WORDS[lang].guide, link: `${prefix}/api/${pkg}/guide/`, collapsed: false, items: sections }];
}

/**
 * @summary Collects everything into `.content`.
 */
function collect() {
    const list = pages();
    const routes = new Map(list.map((page) => [page.source, page.route]));

    for (const page of list) {
        const body = rewrite(page, routes);
        write(page.route, page.route.endsWith('/index.md') || page.route === 'index.md' ? homeOr(page, body) : body);
    }

    for (const lang of /** @type {const} */ (['en', 'ru'])) {
        const prefix = lang === 'en' ? '' : 'ru/';
        write(`${prefix}api/index.md`, index(lang, 'api'));
        write(`${prefix}dev/index.md`, index(lang, 'dev'));
    }

    write('sidebars.json', `${JSON.stringify(sidebars(list), null, 2)}\n`);
    console.log(`collect: ${list.length} pages for ${packages.join(', ')} → ${relative(ROOT, OUT)}`);
}

/**
 * @summary Wraps a home page into the hero layout; any other index page stays as it is.
 *
 * @param {Page} page - The page.
 * @param {string} body - The rewritten markdown.
 * @returns {string} The page.
 */
function homeOr(page, body) {
    return page.route === 'index.md' || page.route === 'ru/index.md' ? home(page.lang, body) : body;
}

const problems = check();

if (problems.length > 0) {
    console.error(`docs:check found ${problems.length} problem(s):\n${problems.map((line) => `  - ${line}`).join('\n')}`);
    process.exit(1);
}

if (process.argv.includes('--check')) {
    console.log(`docs:check: ${packages.join(', ')} and .github/docs have every document in en and ru`);
} else {
    collect();
}
