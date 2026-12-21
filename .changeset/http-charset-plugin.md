---
'@metapraxis/jext-http': minor
---

New `charset` plugin (`@metapraxis/jext-http/charset`, also in `all`): a text body in the charset its `Content-Type` declares (`windows-1251`, `koi8-r`, `shift_jis`…) is decoded in that charset instead of UTF-8, for every format and for the error body.
