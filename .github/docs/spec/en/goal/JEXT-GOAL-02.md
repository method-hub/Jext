# JEXT-GOAL-02. Size

[Русская версия](../../ru/goal/JEXT-GOAL-02.md)

`MUST` · `planned`

A package, minified and gzipped for the browser the way an app bundles it, is the smallest of its kind. Size
tests in `packages/<pkg>/tests/Size/` build the package and each competitor and fail when the package is not smaller;
they gate CI. A feature that not every app needs is a plugin in a subpath export, so it costs nothing until it is
imported.
