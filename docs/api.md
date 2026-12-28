# API overview

API is short for everything you can use in your code that Dock-Ock gives you: parts to draw with, colours, storage, and ways to ask for things. These pages are for looking things up. To learn how to use them, begin with [your first widget](first-widget.md).

Everything Dock-Ock offers to widgets is in one module. Start each file with it:

```qml
import QtQuick
import DockOck.Api as Api
```

You can also import {{imports}}.

| What | What it's for | Permission |
| --- | --- | --- |
| [`Api.Widget`](api-widget.md) | The tile in the dock | |
| [`Api.Panel`](api-panel.md) | What rises from it | |
| [`Api.Tile`, `Label`, `Ring`, `Icon`, …](api-parts.md) | Ready-made parts | |
| [`Api.Theme`](api-theme.md) | Colours that fit light and dark | |
| [`Api.Storage`](api-storage.md) | Values that last | |
| [`Api.Dock.fetch`, `fetchJson`](api-dock.md) | The internet | `network:<site>` |
| [`Api.Dock.notify`](api-dock.md) | Notifications | `notifications` |
| [`Api.Dock.openLink`](api-dock.md) | Web pages | `links` |
| [`Api.Dock.launchApp`](api-dock.md) | Starting apps | `apps` |
| [`Api.Dock.copy`](api-dock.md) | The clipboard | `clipboard` |
| [`Api.System`](api-system.md) | Processor, memory, battery | `system` |
| [`Api.Media`](api-media.md) | What's playing | `media` |

If you use something without its permission, nothing happens and `dock-ock ext dev` prints a hint. `dock-ock ext check` finds it as well.

## Which import for what

Parts that begin with `Api.` come from Dock-Ock and are described here. Others, such as `Rectangle`, `Text`, `Row` and `Timer`, come from Qt. [QML from zero](qml.md) introduces the ones you'll use most, and [Qt's reference](https://doc.qt.io/qt-6/qmltypes.html) has them all.

## Version

This describes version {{apiVersion}}, the `apiVersion` in your `extension.json`. [Versions](versions.md) says what we promise about changes. Your code can read it from `Api.Dock.apiVersion`.
