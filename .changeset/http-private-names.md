---
'@metapraxis/jext-http': patch
---

The build shortens private member names: the core is 3.84 KB min + gzip (was 3.93), every plugin 7.04 KB. Fixed: in the built package two plugins' decoders could overwrite each other, so a CSV or other plugin format came back as text.
