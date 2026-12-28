# Dock-Ock extensions

Widgets and docks for [Dock-Ock](https://affx08.github.io/dock-ock-extensions/), a dock for KDE Plasma 6.

- **Get them:** in Dock-Ock, open Settings, then Marketplace. You can also [look around on the website](https://affx08.github.io/dock-ock-extensions/).
- **Make your own:** begin with [the guides](https://affx08.github.io/dock-ock-extensions/docs/).
- **Send yours in:** put it in `extensions/`, open a pull request, and we'll review it. [Publishing](https://affx08.github.io/dock-ock-extensions/docs/publish.html) explains each step.

## What's here

| Folder | What it holds |
| --- | --- |
| `extensions/` | Every extension in the marketplace, with its code |
| `docs/` | The guides |
| `site/` | The website: page templates, and a working copy of the dock in `static/dock.js` |
| `tools/` | The checks, and what builds the marketplace |
| `rules.json` | What extensions may contain and ask for |
| `withdrawn.json` | Extensions that were taken down for safety, and why |

Dock-Ock itself isn't open source, and its code isn't here.

## Working on the marketplace itself

You need Node 22 and Qt's `qsb` tool.

```sh
npm ci
npm run check
npm run build     # makes dist/, which holds the website and what the app downloads
```

To look at the website, serve `dist/` with any web server, such as `python3 -m http.server -d dist`. The list of guides is in `site/site.json`. `{{code:file|first line|last line}}` in a guide quotes a real extension, or the finished tutorial in `docs/examples/`, so examples stay in step with their code.

## Licenses

Each extension has the license named in its `extension.json`. The tools, guides and website are under the MIT license in [LICENSE](LICENSE). The fonts have their own, in `site/static/fonts/LICENSE.txt`. The Dock-Ock name and logo aren't covered by it.
