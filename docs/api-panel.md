# Api.Panel

What rises from the dock. The file named under `panel` in `extension.json` has an `Api.Panel` at the top. [Build a panel](panels.md) is the guide to it.

```qml
Api.Panel {
    id: panel
    implicitWidth: 260
    implicitHeight: content.implicitHeight
    Column { id: content; width: parent.width /* … */ }
}
```

## What you set

| Property | Type | What it does | At first |
| --- | --- | --- | --- |
| `implicitWidth`, `implicitHeight` | number | The panel's size. It follows when they change | |
| `glass` | bool | Draws glass behind the panel. Turn it off to draw your own shape | `true` |
| `takesKeyboard` | bool | The panel receives typing. Needed for text boxes | `false` |

## What you can read

| Property | Type | What it tells you |
| --- | --- | --- |
| `prefs` | object | The [preferences](preferences.md) of the tile it belongs to |
| `edge` | text | `"bottom"`, `"left"` or `"right"` |
| `vertical` | bool | The dock is on a side |
| `active` | bool | The panel can be seen |

## What you can call

| Function | What it does |
| --- | --- |
| `close()` | Closes the panel |
| `setPref(key, value)` | Changes a preference, as if it was changed in Settings |

A panel is created each time it opens and removed when it closes. [When your code runs](lifecycle.md) explains what that means for you.
