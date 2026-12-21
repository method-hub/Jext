import ts from 'typescript';

/**
 * @summary Finds the private class members of a package whose names can be shortened in its build, and gives each a
 * short name.
 *
 * @description A minifier shortens variables, but never the names of properties: `this.defaults` stays `defaults`,
 * because any object could have a property of that name. A `private` member is reachable only inside its class, so
 * its name can be shortened, but only when no other property in the code has the same name: `esbuild` renames a
 * property name everywhere it appears. The type checker tells which `x.name` is which: a name is safe when every
 * property access, object key, interface member and string with that text belongs to a private member. The short
 * names are not used by any property of the program either, and the map is built once for the whole build, so the
 * core, the plugins and their shared chunks agree on it (http ADR 0013).
 */
export default class PrivateNames {
    private readonly program: ts.Program;
    private readonly checker: ts.TypeChecker;
    private readonly privates = new Set<string>();
    private readonly taken = new Set<string>();

    constructor(tsconfig: string) {
        const config = ts.getParsedCommandLineOfConfigFile(
            tsconfig,
            {},
            {
                ...ts.sys,
                onUnRecoverableConfigFileDiagnostic: (diagnostic) => {
                    throw new Error(ts.flattenDiagnosticMessageText(diagnostic.messageText, '\n'));
                },
            }
        ) as ts.ParsedCommandLine;

        this.program = ts.createProgram(config.fileNames, config.options);
        this.checker = this.program.getTypeChecker();
        this.program
            .getSourceFiles()
            .filter((file) => !file.isDeclarationFile)
            .forEach((file) => this.visit(file));
    }

    /**
     * @summary The names that are safe to shorten, each with its short name, as esbuild's `mangleCache` takes it.
     *
     * @returns The map from a private member name to its short name.
     */
    public map(): Record<string, string> {
        const safe = [...this.privates].filter((name) => !this.taken.has(name)).sort();
        const map: Record<string, string> = {};
        let index = 0;

        for (const name of safe) {
            let short = PrivateNames.short(index);

            index += 1;

            while (this.taken.has(short) || this.privates.has(short)) {
                short = PrivateNames.short(index);
                index += 1;
            }

            map[name] = short;
        }

        return map;
    }

    /**
     * @summary The regular expression of esbuild's `mangleProps`: exactly the names of the map.
     *
     * @param map - The map from `map()`.
     * @returns The expression, or one that matches nothing when the map is empty.
     */
    public static pattern(map: Record<string, string>): RegExp {
        const names = Object.keys(map);

        return names.length > 0 ? new RegExp(`^(?:${names.join('|')})$`) : /^(?!)$/;
    }

    /**
     * @summary The short name number `index`: `a`…`z`, `A`…`Z`, then two letters.
     *
     * @param index - The number of the name, from 0.
     * @returns The name.
     */
    private static short(index: number): string {
        const letters = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';

        return index < letters.length
            ? letters[index]
            : letters[Math.floor(index / letters.length) - 1] + letters[index % letters.length];
    }

    /**
     * @summary Whether a declaration is a private member of a class.
     *
     * @param node - The declaration.
     * @returns `true` for a `private` property, method or accessor.
     */
    private static isPrivate(node: ts.Declaration): boolean {
        return (
            (ts.isPropertyDeclaration(node) ||
                ts.isMethodDeclaration(node) ||
                ts.isGetAccessor(node) ||
                ts.isSetAccessor(node)) &&
            (ts.getCombinedModifierFlags(node) & ts.ModifierFlags.Private) !== 0
        );
    }

    /**
     * @summary Records the names of one node and its children: private members as candidates, every other use of a
     * property name as taken.
     *
     * @param node - The node.
     */
    private visit(node: ts.Node): void {
        if (ts.isStringLiteralLike(node)) {
            this.taken.add(node.text);
        } else if (
            (ts.isPropertyDeclaration(node) ||
                ts.isMethodDeclaration(node) ||
                ts.isGetAccessor(node) ||
                ts.isSetAccessor(node) ||
                ts.isPropertySignature(node) ||
                ts.isMethodSignature(node) ||
                ts.isPropertyAssignment(node) ||
                ts.isShorthandPropertyAssignment(node) ||
                ts.isEnumMember(node)) &&
            ts.isIdentifier(node.name)
        ) {
            (PrivateNames.isPrivate(node) ? this.privates : this.taken).add(node.name.text);
        } else if (ts.isBindingElement(node) && ts.isObjectBindingPattern(node.parent)) {
            const name = node.propertyName ?? node.name;

            if (ts.isIdentifier(name)) {
                this.taken.add(name.text);
            }
        } else if (ts.isPropertyAccessExpression(node)) {
            this.access(node.name);
        }

        ts.forEachChild(node, (child) => this.visit(child));
    }

    /**
     * @summary Marks the name of `x.name` as taken unless it resolves to private members only.
     *
     * @param name - The name after the dot.
     */
    private access(name: ts.MemberName): void {
        const declarations = this.checker.getSymbolAtLocation(name)?.declarations ?? [];

        if (declarations.length === 0 || !declarations.every((declaration) => PrivateNames.isPrivate(declaration))) {
            this.taken.add(name.text);
        }
    }
}
