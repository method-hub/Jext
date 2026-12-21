// @ts-check
/**
 * Checks that a branch changes only the files its scope allows (scopes.yaml, ADR 0015).
 *
 *   npm run scope:check -- http                  the files changed since origin/main, for the scope http
 *   npm run scope:check -- http --base release   against origin/release
 *   PR_TITLE='feat(http): …' PR_BODY='…' npm run scope:check   what CI runs: the scope comes from the title
 *
 * A file is allowed when it is in `owns` or `may` of the scope, or in `ask` with a line
 * `Scope-exception: <glob> <why>` in the pull request description (PR_BODY). A file in `never`, or in no list,
 * fails the check. Exit code 1 lists every file that is outside the scope and what to do about it.
 */
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { matchesGlob, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse } from 'yaml';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');

/** @typedef {{ owns?: string[], may?: string[], ask?: string[], never?: string[] }} Scope */

/**
 * @summary The scope of a Conventional Commit title: `feat(http): …` → `http`.
 *
 * @param {string} title - The title of the pull request.
 * @returns {string | null} The scope, `null` when the title has none.
 */
export function scopeOf(title) {
    return /^\w+\((?<scope>[\w-]+)\)!?:/.exec(title.trim())?.groups?.scope ?? null;
}

/**
 * @summary The globs of the lines `Scope-exception: <glob> <why>` of a pull request description.
 *
 * @param {string} body - The description.
 * @returns {string[]} The globs.
 */
export function exceptionsOf(body) {
    return [...body.matchAll(/^Scope-exception:\s*(?<glob>\S+)/gim)].map((match) => match.groups?.glob ?? '');
}

/**
 * @summary Whether a path matches one of the globs.
 *
 * @param {string} file - A path relative to the repository root.
 * @param {string[] | undefined} globs - The globs.
 * @returns {boolean} `true` on a match.
 */
function matches(file, globs) {
    return (globs ?? []).some((glob) => matchesGlob(file, glob));
}

/**
 * @summary The files of a change that its scope does not allow.
 *
 * @param {Scope} scope - The scope from scopes.yaml.
 * @param {string[]} files - The changed paths, relative to the repository root.
 * @param {string[]} exceptions - The globs of `Scope-exception` lines.
 * @returns {{ file: string, reason: string }[]} One entry for each file outside the scope.
 */
export function violations(scope, files, exceptions) {
    return files.flatMap((file) => {
        if (matches(file, scope.never)) {
            return [{ file, reason: 'another area (never)' }];
        }

        if (matches(file, scope.owns) || matches(file, scope.may)) {
            return [];
        }

        if (matches(file, scope.ask)) {
            return matches(file, exceptions)
                ? []
                : [{ file, reason: 'a shared file (ask): needs a person and a Scope-exception line' }];
        }

        return [{ file, reason: 'not in this scope' }];
    });
}

/**
 * @summary The value of a command line option: `--base release` → `release`.
 *
 * @param {string} name - The option without dashes.
 * @returns {string | undefined} The value.
 */
function option(name) {
    const index = process.argv.indexOf(`--${name}`);

    return index === -1 ? undefined : process.argv[index + 1];
}

/**
 * @summary Runs the check and exits with 1 when a file is outside the scope.
 *
 * @returns {Promise<void>} Resolves when the check passed.
 */
async function main() {
    const config = /** @type {{ scopes: Record<string, Scope> }} */ (
        parse(readFileSync(resolve(ROOT, 'scopes.yaml'), 'utf8'))
    );
    const title = process.env.PR_TITLE ?? '';
    const name = process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2] : scopeOf(title);
    const base = option('base') ?? process.env.BASE_REF ?? 'main';

    if (!name) {
        console.error(
            `scope:check: no scope. The pull request title needs one, "feat(http): …", or run it as "npm run scope:check -- http".`
        );
        process.exit(1);
    }

    // Every scope commitlint accepts must have its area, or a valid title would have nothing to check against
    const { createRequire } = await import('node:module');
    const commitlint = createRequire(import.meta.url)(resolve(ROOT, 'commitlint.config.cjs'));
    const missing = /** @type {string[]} */ (commitlint.rules['scope-enum'][2]).filter((key) => !config.scopes[key]);

    if (missing.length > 0) {
        console.error(`scope:check: scopes.yaml has no entry for ${missing.join(', ')} (commitlint.config.cjs).`);
        process.exit(1);
    }

    const scope = config.scopes[name];

    if (!scope) {
        console.error(`scope:check: "${name}" is not in scopes.yaml (${Object.keys(config.scopes).join(', ')}).`);
        process.exit(1);
    }

    // --no-renames lists a moved file twice, as deleted and as added, so leaving an area counts too
    const files = execFileSync('git', ['diff', '--name-only', '--no-renames', `origin/${base}...HEAD`], {
        cwd: ROOT,
        encoding: 'utf8',
    })
        .split('\n')
        .filter(Boolean);
    const problems = violations(scope, files, exceptionsOf(process.env.PR_BODY ?? ''));

    if (problems.length === 0) {
        console.log(
            `scope:check: ${files.length} file(s) changed since origin/${base}, all inside the scope "${name}".`
        );
        return;
    }

    console.error(
        [
            `scope:check: ${problems.length} file(s) outside the scope "${name}" (scopes.yaml):`,
            ...problems.map(({ file, reason }) => `  - ${file}: ${reason}`),
            '',
            'Move these changes into a separate pull request in their own scope (merged first), or ask a person to widen',
            'the scope of this one. A shared file (ask) passes with "Scope-exception: <path> <why>" in the description.',
        ].join('\n')
    );
    process.exit(1);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
    await main();
}
