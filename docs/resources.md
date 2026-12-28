# Templates and files

Files to start from, sizes to stick to, and places to learn more.

## To download

| File | What's in it |
| --- | --- |
| [Starter widget](../downloads/widget-starter.zip) | A tile, a panel and a setting. The same as `dock-ock ext new` |
| [Starter dock](../downloads/dock-starter.zip) | A style to change. The same as `dock-ock ext new --dock` |
| [Icon template](../downloads/icon-template.svg) | The right margins and corners, 256 by 256. Opens in Inkscape, Figma and others |
| [Rules](../rules.json) | Everything the check knows, for tools of your own |

In a downloaded starter, change `yourname` and the name in `extension.json` first.

## Tools

- The [playground](../playground/) turns choices into a style you can copy.
- `dock-ock ext shot` takes pictures of your widget. All commands are on [Command line](command-line.md).

## Measurements

| What | How much |
| --- | --- |
| Margin around an app icon | 7% on each side |
| Corners of a tile | 22.5% of its side |
| Thinnest line in a tile | 3% of `size`, at least 1 pixel |
| Panel width | 200 to 360 pixels |
| Text in a panel | 13 pixels, 11 for small print |
| Icon in the marketplace | 256 by 256, readable at 32 |
| Screenshot | About 1000 by 600 |

## Real extensions to learn from

Every extension's code is in the [extensions folder]({{repo}}/tree/main/extensions). These have a page that walks you through them:

{{links:example-timer|State shared by a tile and a panel;example-weather|Fetching, failing and trying again;example-note|A panel with its own shape;example-load|Drawing a graph;example-aurora|A dock with a shader}}

## If you write with an AI model

Give it [llms-full.txt](../llms-full.txt): all of these guides in one file of plain text. [llms.txt](../llms.txt) is the short list of pages. Run what it writes, and read it: you're the one who answers for it in review.

## Elsewhere

- [Qt's QML reference](https://doc.qt.io/qt-6/qmltypes.html)
- [Standard icon names](https://specifications.freedesktop.org/icon-naming-spec/latest/)
- [The Book of Shaders](https://thebookofshaders.com/), for docks that move
