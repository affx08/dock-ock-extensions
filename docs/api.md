# API overview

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

## New to QML?

Qt's [introduction to QML](https://doc.qt.io/qt-6/qmlapplications.html) covers the basics in an hour or so. You need to know three things to begin:

- Items sit inside items: `Rectangle { Text { } }`.
- `width: parent.width / 2` isn't an instruction but a rule. It stays true when the parent changes.
- `onClicked: count += 1` runs JavaScript when something happens.

## Version

This describes version {{apiVersion}}, the `apiVersion` in your `extension.json`. [Versions](versions.md) says what we promise about changes. Your code can read it from `Api.Dock.apiVersion`.
