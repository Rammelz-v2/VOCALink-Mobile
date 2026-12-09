# Third-party notices

The VocaLink student app bundles the following third-party images. They are downloaded by `scripts/fetch-icons.mjs` from one pinned commit of the Noto Emoji repository (`googlefonts/noto-emoji` @ `99701e07d3d1fe1bdbcdb14964547f0fd592966f`).

## Noto Emoji images

- **Files:** `assets/icons/noto/*.png` (from `2D/png/512/` in the repository)
- **Source:** https://github.com/googlefonts/noto-emoji
- **Copyright:** Copyright 2013 Google LLC
- **License:** Apache License, Version 2.0

The images are used unmodified. Each file name is the Unicode code point sequence of the emoji (for example `emoji_u1f4a7.png` is U+1F4A7, droplet).

```
Copyright 2013 Google LLC

Licensed under the Apache License, Version 2.0 (the "License");
you may not use these files except in compliance with the License.
You may obtain a copy of the License at

    http://www.apache.org/licenses/LICENSE-2.0

Unless required by applicable law or agreed to in writing, software
distributed under the License is distributed on an "AS IS" BASIS,
WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
See the License for the specific language governing permissions and
limitations under the License.
```

## Flags (region-flags)

- **Files:** `assets/icons/flags/*.png` (from `third_party/region-flags/png/` in the Noto Emoji repository)
- **Source:** https://github.com/googlefonts/region-flags, as bundled in Noto Emoji
- **License:** Public domain, or otherwise exempt from copyright

From the region-flags license file: "The flags in this package were downloaded from Wikipedia and checked to be in Public Domain or otherwise exempt from Copyright." Two of the bundled flags are listed there as exempt under national law rather than tagged public domain: Mexico (`mx`) and Malaysia (`my`). Details for each flag: https://github.com/googlefonts/noto-emoji/tree/main/third_party/region-flags/html
