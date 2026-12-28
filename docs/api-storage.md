# Api.Storage

Keeps values between restarts. It needs no permission.

```qml
property int count: Api.Storage.get("count", 0)
Connections {
    target: Api.Storage
    function onChanged(key) { if (key === "count") widget.count = Api.Storage.get("count", 0) }
}
```

## Functions

| Function | What it does |
| --- | --- |
| `get(key, fallback)` | Reads a value, or gives `fallback` when there's none |
| `set(key, value)` | Saves text, a number, `true` or `false`, a list or an object. Returns `false` if it couldn't |
| `remove(key)` | Deletes a value |
| `keys()` | Lists the keys |

## Signal

`changed(key)` tells you when something was saved or removed, by the tile, the panel, or another copy of the widget.

## What to know

- **Listen for changes.** `property int count: Api.Storage.get("count", 0)` reads once. It doesn't update by itself, which is why the example above has `Connections`.
- **It's shared.** All tiles and panels of your extension use the same storage. If people may add your widget twice and each should remember its own things, put something from `prefs` in the key.
- **There's room for 1 MB.** When it's full, `set` returns `false` and saves nothing.
- **It goes when the extension goes.** Removing the extension deletes it.
- **It isn't a safe.** Values are stored on the person's computer as plain text, in a file only they can read. Ask for keys with a [preference](preferences.md) of type `password`.

## Changing the shape of what you save

An update of your widget meets values that an older version saved. Read them with care:

```qml
const saved = Api.Storage.get("done", null);
const count = saved && typeof saved.count === "number" ? saved.count : 0;
```
