# Give it settings

List your settings in `extension.json` and Dock-Ock builds the form. People open it by right-clicking the widget, or from Settings.

```json
"preferences": [
  { "key": "place", "title": "Town or city", "type": "text", "default": "", "placeholder": "Lisbon" },
  { "key": "unit", "title": "Temperature in", "type": "choice", "default": "celsius",
    "options": [ { "value": "celsius", "title": "Celsius" }, { "value": "fahrenheit", "title": "Fahrenheit" } ] },
  { "key": "wind", "title": "Show the wind", "type": "toggle", "default": false }
]
```

Your code reads them from `prefs`, in the tile and in the panel:

```qml
Api.Label { visible: widget.prefs.wind; text: widget.prefs.place }
```

`prefs` is always filled in: with what the person chose, or with your default. When someone changes a setting, everything that uses it updates by itself.

## The types

| Type | What people get | What your code gets |
| --- | --- | --- |
| `text` | A text box | Text |
| `password` | A text box that hides what's typed | Text |
| `number` | A box that takes numbers | A number |
| `toggle` | A switch | `true` or `false` |
| `choice` | A drop-down | The `value` of the chosen option |
| `color` | A colour picker | Text like `#336699` |

## Acting on a change

Make a property out of the settings that matter, and respond when it changes:

```qml
readonly property string key: prefs.place.trim() + "|" + prefs.unit
onKeyChanged: load()
```

## Changing one from your widget

`setPref(key, value)` does the same as changing it in the form. It suits a switch in your panel that people will look for there.

## Settings or storage?

Settings are what people decide. Storage is what your widget remembers. A town is a setting, the last weather report is storage. Every copy of a widget has its own settings, and all copies share one storage.

## Keys and passwords

If your widget needs a key for a service, ask for it with the type `password`, and say in the title where to get one. Never put your own key in the code: everyone can read it.

## Fewer is better

- A widget that works before anyone opens its settings is a better widget. Pick good defaults.
- If you can't decide between two ways to do something, choose one. Don't ask.
- Test numbers against nonsense: 0, a minus, a million.
