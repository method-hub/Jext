const js = require('@eslint/js');
const tsPlugin = require('@typescript-eslint/eslint-plugin');
const prettier = require('eslint-config-prettier/flat');
const jsdoc = require('eslint-plugin-jsdoc');
const stylistic = require('@stylistic/eslint-plugin');

/**
 * ESLint 9 flat config. Replaces .eslintrc.cjs and every .eslintignore:
 * ESLint 9 no longer reads them.
 */
module.exports = [
  {
    ignores: ['**/dist/**', '**/node_modules/**', '**/*config*', '**/*.md', 'tests/**', 'skills/**'],
  },
  js.configs.recommended,
  ...tsPlugin.configs['flat/strict'],
  ...tsPlugin.configs['flat/recommended-type-checked'],
  prettier,
  {
    files: ['packages/**/*.ts'],
    languageOptions: {
      parserOptions: {
        project: './tsconfig.json',
        tsconfigRootDir: __dirname,
      },
    },
    plugins: { '@stylistic': stylistic },
    rules: {
      // Code style (AGENTS.md › Code style): a blank line around every block statement and before return, and after
      // a group of declarations; `npm run lint:fix` inserts them. The first and last line of a block need none.
      '@stylistic/padding-line-between-statements': [
        'error',
        { blankLine: 'always', prev: '*', next: ['block-like', 'return'] },
        { blankLine: 'always', prev: 'block-like', next: '*' },
        { blankLine: 'always', prev: ['const', 'let'], next: '*' },
        { blankLine: 'any', prev: ['const', 'let'], next: ['const', 'let'] },
      ],

      '@typescript-eslint/no-unnecessary-condition': 'off',
      '@typescript-eslint/unbound-method': [
        'error',
        {
          ignoreStatic: true,
        },
      ],
      '@typescript-eslint/no-extraneous-class': 'off',
      '@typescript-eslint/explicit-member-accessibility': ['error', { overrides: { constructors: 'no-public' } }],

      'comma-dangle': [
        'error',
        {
          arrays: 'always-multiline',
          objects: 'always-multiline',
          imports: 'always-multiline',
          exports: 'always-multiline',
          functions: 'never',
        },
      ],

      'no-unused-vars': 'off',
      '@typescript-eslint/no-unused-vars': [
        'error',
        {
          varsIgnorePattern: '^_',
          argsIgnorePattern: '^_',
          caughtErrorsIgnorePattern: '^_',
          ignoreRestSiblings: true,
        },
      ],

      camelcase: 'off',
      '@typescript-eslint/naming-convention': [
        'error',
        { selector: 'variable', format: ['camelCase', 'UPPER_CASE', 'PascalCase'], leadingUnderscore: 'allow' },
        { selector: 'parameter', format: ['camelCase'], leadingUnderscore: 'allow' },
        { selector: 'memberLike', modifiers: ['private'], format: ['camelCase'], leadingUnderscore: 'allow' },
        { selector: 'typeLike', format: ['PascalCase'] },
      ],

      'max-lines-per-function': ['error', 35],
      'max-classes-per-file': ['error', 1],
      'max-params': ['error', 3],
      'max-depth': ['error', 2],

      'no-plusplus': ['error', { allowForLoopAfterthoughts: true }],
      'no-unused-expressions': 'error',
      'no-negated-condition': 'error',
      'no-mixed-operators': 'error',
      'no-nested-ternary': 'error',
      'no-useless-return': 'error',
      'no-param-reassign': 'error',
      'no-return-assign': 'error',
      'no-multi-assign': 'error',
      'no-return-await': 'error',
      'no-undefined': 'error',
      'no-sequences': 'error',
      'no-lonely-if': 'error',
      'no-multi-str': 'error',
      'no-shadow': 'error',
      'no-var': 'error',

      'prefer-promise-reject-errors': 'error',
      'prefer-named-capture-group': 'error',
      'prefer-destructuring': 'error',
      'prefer-object-spread': 'error',
      'prefer-template': 'error',
      'prefer-const': 'error',

      'require-await': 'off',
      'dot-notation': 'error',
      'vars-on-top': 'error',

      eqeqeq: 'error',
      yoda: 'error',
    },
  },
  {
    files: ['packages/http/index.ts', 'packages/http/plugins/*.ts', 'packages/http/src/**/*.ts', 'packages/collection/index.ts', 'packages/collection/plugins/*.ts', 'packages/collection/src/**/*.ts'],
    plugins: { jsdoc },
    settings: { jsdoc: { mode: 'typescript' } },
    rules: {
      'jsdoc/require-jsdoc': [
        'error',
        {
          publicOnly: false,
          checkConstructors: false,
          require: { ClassDeclaration: true, MethodDefinition: true, FunctionDeclaration: true },
          contexts: [
            'TSInterfaceDeclaration',
            'TSTypeAliasDeclaration',
            'TSInterfaceBody > TSMethodSignature',
            'TSInterfaceBody > TSPropertySignature',
          ],
        },
      ],
      // Every block needs @summary, or @inheritDoc to take the comment of the member it implements.
      'jsdoc/no-restricted-syntax': [
        'error',
        {
          contexts: [
            'ClassDeclaration',
            'MethodDefinition',
            'FunctionDeclaration',
            'TSInterfaceDeclaration',
            'TSTypeAliasDeclaration',
            'TSMethodSignature',
          ].map((context) => ({
            context,
            comment: 'JsdocBlock:not(:has(JsdocTag[tag=/^(summary|inheritDoc)$/]))',
            message: 'Add @summary (or @inheritDoc to reuse the comment of the implemented member)',
          })),
        },
      ],
      'jsdoc/require-description': ['error', { contexts: ['TSInterfaceBody > TSPropertySignature'], descriptionStyle: 'body' }],
      'jsdoc/no-blank-blocks': 'error',
      'jsdoc/require-param': ['error', { checkDestructured: false }],
      'jsdoc/require-param-description': 'error',
      'jsdoc/require-returns': ['error', { checkGetters: false }],
      'jsdoc/require-returns-description': 'error',
      'jsdoc/check-param-names': ['error', { checkDestructured: false }],
      'jsdoc/check-tag-names': ['error', { definedTags: ['summary'] }],
      'jsdoc/no-types': 'error',
      // The order of tags (AGENTS.md › Code conventions): @example, then @see with the folder of the tests, close the block.
      'jsdoc/sort-tags': [
        'error',
        {
          alphabetizeExtras: false,
          reportTagGroupSpacing: false,
          reportIntraTagGroupSpacing: false,
          tagSequence: [
            { tags: ['summary', 'description', 'inheritDoc'] },
            { tags: ['template', 'typeParam', 'param', 'returns', 'throws'] },
            { tags: ['deprecated', 'since'] },
            { tags: ['example'] },
            { tags: ['see'] },
          ],
        },
      ],
    },
  },
  {
    // Public API: what index.ts exports and the objects it returns.
    files: [
      'packages/http/index.ts',
      'packages/http/plugins/*.ts',
      'packages/http/src/Contract/Client.ts',
      'packages/http/src/Contract/Plugin.ts',
      'packages/http/src/Error/*.ts',
      'packages/http/src/Contract/HttpRequest.ts',
      'packages/http/src/Contract/StreamRequest.ts',
      // Public API of @metapraxis/jext-collection: collection() and the methods of the wrappers it returns.
      'packages/collection/index.ts',
      'packages/collection/src/Value.ts',
      'packages/collection/src/Pipeline.ts',
      'packages/collection/src/*/*Pipeline.ts',
      'packages/collection/src/*/*Root.ts',
      'packages/collection/src/*/*Prototype.ts',
      'packages/collection/src/*/*Extensions.ts',
      // A plugin and what it exports, like the http plugins.
      'packages/collection/plugins/*.ts',
      'packages/collection/src/Abstracts/Plugin.ts',
      'packages/collection/src/ArrayBuffer/extensions/*.ts',
      // The pure Array functions can be imported on their own (Array is the reference type; the others follow).
      'packages/collection/src/Array/extensions/*.ts',
    ],
    rules: {
      'jsdoc/require-example': [
        'error',
        {
          checkConstructors: false,
          contexts: [
            'ClassDeclaration',
            'MethodDefinition[accessibility="public"]',
            'TSMethodSignature',
            'ExportNamedDeclaration > VariableDeclaration',
            'ExportNamedDeclaration > FunctionDeclaration',
            'ExportNamedDeclaration > TSDeclareFunction',
          ],
        },
      ],
    },
  },
  {
    files: ['packages/*/tests/**/*.ts'],
    rules: {
      'max-lines-per-function': 'off',
    },
  },
  // packages/ holds TypeScript only: any JavaScript file there is an error (configs outside packages/ may stay JS)
  {
    files: ['packages/**/*.{js,mjs,cjs,jsx}'],
    ...tsPlugin.configs['flat/disable-type-checked'],
    rules: {
      ...tsPlugin.configs['flat/disable-type-checked'].rules,
      'no-restricted-syntax': [
        'error',
        { selector: 'Program', message: 'packages/ holds TypeScript only: rename this file to .ts' },
      ],
    },
  },
];
