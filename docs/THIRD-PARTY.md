# Third-party runtime libraries

Three small browser libraries are vendored as their published minified dist files in `vendor/` and loaded with plain `<script defer>` tags before `src/app.js`. No bundler, no CDN at runtime; the service worker precaches them with the rest of the shell.

| Library | Vendor file | Version | Licence | Licence file | Upstream |
|---|---|---|---|---|---|
| [marked](https://github.com/markedjs/marked) | `vendor/marked.min.js` | 15.0.12 | MIT | `vendor/licenses/marked.LICENSE.md` | `https://github.com/markedjs/marked` |
| [DOMPurify](https://github.com/cure53/DOMPurify) | `vendor/purify.min.js` | 3.5.3 | Apache-2.0 (dual MPL-2.0) | `vendor/licenses/DOMPurify.LICENSE` | `https://github.com/cure53/DOMPurify/releases/tag/3.5.3` |
| [Sortable](https://github.com/SortableJS/Sortable) | `vendor/Sortable.min.js` | 1.15.7 | MIT | `vendor/licenses/Sortable.LICENSE` | `https://github.com/SortableJS/Sortable` |

SHA-256 of the vendored files:

| File | SHA-256 |
|---|---|
| `vendor/marked.min.js` | `3e7e7d7feb3e5d58cb6c804f68ab5c24cc7e5eb6270fd6e5cbb9124739217d0c` |
| `vendor/purify.min.js` | `67e92273428249a5085fb71928eb3f15f05953acb6c711d40ae7df8fa985f09f` |
| `vendor/Sortable.min.js` | `bf4241bc73fef7f11c59a283a69fe8051cdd31c6d8ff5a2b9ba219e7831fcf76` |

## Where they are pinned

- **marked 15.0.12** — the last upstream release whose npm dist ships `marked.min.js`; marked 16+ dropped the minified file (only `lib/marked.umd.js` remains).
- **DOMPurify 3.5.3** — `purify.min.js` is the official GitHub release asset (`releases/download/3.5.3/purify.min.js`).
- **Sortable 1.15.7** — the latest release tag; the npm package's root `Sortable.min.js` is the minified UMD build.

`scripts/vendor.sh` fetches any missing file again (pinned URLs, no `curl | sh`), and the dist files live in `vendor/` (not the git-ignored `vendor/sources/` clones).

## What the app uses them for

- **Notes screen markdown** — `src/lib/markdown.js` renders a note with marked, then sanitises the HTML with DOMPurify using `SANITIZE_CONFIG`: an explicit allow-list of tags/attributes, `FORBID_TAGS` for `script`/`style`/`iframe`/`object`/`embed`/`form`/…, no `on*` handler attributes, `ALLOW_DATA_ATTR: false`, and an `ALLOWED_URI_REGEXP` that rejects `javascript:` and `data:` URLs. If DOMPurify is unavailable the helper fails closed and escapes the text instead of rendering raw HTML.
- **Habit list drag-reorder** — `Sortable.create` on `#habitList` with a `.hb-drag` handle persists the new order in `state.habits` via `src/lib/reorder.js` (`move`), next to keyboard Move up / Move down buttons (`moveIdBy`) on every row.

The attached licence texts are kept verbatim beside the code; keep them with the files if the app is redistributed.
