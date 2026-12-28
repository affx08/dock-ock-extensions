# Api.Widget

The tile. The file named under `tile` in `extension.json` has an `Api.Widget` at the top, and you draw anything inside it.

```qml
Api.Widget {
    id: widget
    tooltip: "Counted " + count
    property int count: Api.Storage.get("count", 0)
    onClicked: Api.Storage.set("count", count + 1)

    Api.Tile { anchors.fill: parent /* … */ }
}
```

## What you can read

| Property | Type | What it tells you |
| --- | --- | --- |
| `size` | number | The length of the tile's shorter side. Size everything from it |
| `width`, `height` | number | The whole tile. Wider than `size` when `span` is above 1 |
| `prefs` | object | The [preferences](preferences.md), by key |
| `hovered` | bool | The pointer is on the tile |
| `panelOpen` | bool | Your panel is open |
| `edge` | text | `"bottom"`, `"left"` or `"right"` |
| `vertical` | bool | The dock is on a side |
| `active` | bool | The dock can be seen. Stop animations you don't need when it's `false` |

## What you can set

| Property | Type | What it does | At first |
| --- | --- | --- | --- |
| `tooltip` | text | The label shown beside the tile | The widget's name |
| `badge` | whole number | A number in the corner, hidden at 0 | `0` |
| `progress` | number | A progress bar from 0 to 1. Below 0 hides it | `-1` |
| `indicator` | bool | The mark that running apps have | `false` |
| `opensPanel` | bool | A click opens the panel | `true` |
| `actions` | list | Entries for the right-click menu | none |

Each action is `{ id: "reset", text: "Start over" }`. Add `enabled: false` to grey one out. Dock-Ock adds its own entries below yours, for settings and for removing the widget.

## What you can respond to

| Signal | When |
| --- | --- |
| `clicked(x, y)` | A click, measured from the top left corner. If there's a panel, it opens as well, unless `opensPanel` is `false` |
| `middleClicked()` | A click with the wheel |
| `scrolled(step)` | A turn of the wheel: 1 or -1 |
| `actionTriggered(id)` | Someone chose one of your `actions` |

To name what a signal hands you, write it as an arrow function: `onScrolled: step => change(step)`.

## What you can call

| Function | What it does |
| --- | --- |
| `openPanel()`, `closePanel()` | Opens or closes your panel |
| `setPref(key, value)` | Changes a preference, as if it was changed in Settings |

## Names to avoid

Every item already has properties such as `left`, `top`, `scale`, `state` and `data`. If you give one of your own the same name, the file won't load. Use `remaining` instead of `left`, and `report` instead of `data`.
