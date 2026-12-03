# JEXT-GOAL-02. Size

[Русская версия](../../ru/goal/JEXT-GOAL-02.md)

`MUST` · `planned`

A package, minified and gzipped for the browser the way an app bundles it, does not grow needlessly. Size tests in
`packages/<pkg>/tests/Size/` build the package and fail when it is over the budget its specification sets, or, for a
package without a budget, when it is not smaller than its competitors ([ADR 0018](../../../adr/en/0018-size-budgets.md));
they gate CI and log the competitors next to it. A feature that not every app needs is a plugin in a subpath export, so it costs nothing until it is
imported.
