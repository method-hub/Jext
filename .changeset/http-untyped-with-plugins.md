---
'@metapraxis/jext-http': patch
---

A JSON body without Content-Type is read once, without a copy, with the plugins installed too: their decoders say they need a Content-Type.
