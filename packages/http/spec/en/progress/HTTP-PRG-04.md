# HTTP-PRG-04. Progress is a plugin

[Русская версия](../../ru/progress/HTTP-PRG-04.md)

`MUST` · `planned`

Progress comes from the plugin `@metapraxis/jext-http/progress`; without it `onUploadProgress` and `onDownloadProgress`
do not compile, and the XHR transport is not in the bundle.
