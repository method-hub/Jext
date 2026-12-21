# Reference tests

[Русская версия](../ru/TESTING.md)

One reference test for each test type. Before you write a test, open the reference of its type and write yours the
same way: the same order of blocks, the same names, the same Arrange-Act-Assert. The rules behind them are in
[AGENTS.md › Tests](../../../AGENTS.md#tests) and the layout in [Architecture › Tests](ARCHITECTURE.md#tests).

## What every reference shows

- **One scenario per file**, named `<Subject>.<method>.<case>.test.ts`: every dot is a narrower scope, a hyphen only
  joins the words of one segment.
- **The name reads as a sentence**: `describe('<Subject>.<method> should <result>')` and `it('when <condition>')`.
- **The order inside `describe` is the order of execution**: declarations, `beforeAll`, `beforeEach`, `it`,
  `afterEach`, `afterAll`.
- **Arrange-Act-Assert** inside `it`, separated by blank lines; the Act is one line.
- **A negative case next to the positive one**, in its own file.
- **Explicit generics** (`http.send<{ id: number }>(url)`) and imports through the aliases `@Http/*`, `@Collection/*`;
  feature tests import the package as an app does.

## The references

| Type | File | Copy from it |
| --- | --- | --- |
| Unit, positive | [BinaryParser.parse.accept](../../../packages/http/tests/Unit/Parsers/BinaryParser/BinaryParser.parse.accept.test.ts) | the smallest complete test: a real `Response`, one call, one expectation; `it.each` for one scenario over several inputs |
| Unit, negative | [BinaryParser.parse.reject](../../../packages/http/tests/Unit/Parsers/BinaryParser/BinaryParser.parse.reject.test.ts) | the negative case as a separate file next to the positive one, with the same shape |
| Unit with a mock | [Http.send.error.body.undecodable](../../../packages/http/tests/Unit/Http/Http.send.error.body.undecodable.test.ts) | the mock of `fetch` in `beforeEach`, `vi.restoreAllMocks()` in `afterEach`; `it` holds only the Act and the Assert |
| Integration | [Http.get.retry](../../../packages/http/tests/Integration/Http/Http.get.retry.test.ts) | a local `node:http` server in `beforeAll`, closed in `afterAll`; state reset in `beforeEach`; a lazy request: building it is the Arrange, awaiting it is the Act |
| Feature | [Http.error.problem-json](../../../packages/http/tests/Feature/Http/Http.error.problem-json.test.ts) | the public API end to end, no mocks: the server answers what the scenario needs, the test imports `@metapraxis/jext-http` |
| Browser | [Http.post.upload-progress](../../../packages/http/tests/Browser/Http/Http.post.upload-progress.test.ts) | only what jsdom cannot show (real `XMLHttpRequest` upload progress), against `/__test/echo` of the browser test server |
| Scenario | [Stampede.one-request](../../../packages/http/tests/Scenario/Load/Stampede/Stampede.one-request.test.ts) | the header comment (what happens, what must hold, why, covers), the public API with the plugins a real app installs, a server that counts what it received; `describe` names the invariant, `it` the situation |

Performance and size tests have no reference yet: they come with the performance tests of the Array module of
`collection`.

## Not like this

- An Act spread over several lines (`controller.abort()` and `await` apart) or an expectation glued to the Act without
  a blank line.
- A test that checks something its subject cannot do: `equal` does not change its input, so "preserves the source"
  proves nothing about it.
- The same template copied over every function (`when applied to a representative array` on `[1, 2]`): each function
  gets the cases of its own behaviour, the empty input and the invalid one.
- A browser test for plain logic that Node shows the same way.
