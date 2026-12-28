# Ready-made parts

You don't have to use these. They follow the dock's theme, so they save you work.

## Api.Tile

The rounded square behind most widgets. It lines up with app icons, whatever the icon size.

| Property | Type | What it does | At first |
| --- | --- | --- | --- |
| `color` | colour | The top | White, or dark grey in the dark theme |
| `color2` | colour | The bottom | A little darker |
| `radius` | number | The corners | Like an app icon |
| `borderColor` | colour | The thin line around it | `Api.Theme.line` |
| `size` | number | The length of its shorter side. Read only | |

## Api.Label

Text in the dock's colour, with digits that keep their width so numbers don't jump. It has all the properties of Qt's `Text`, plus:

| Property | Type | What it does | At first |
| --- | --- | --- | --- |
| `soft` | bool | A fainter colour, for the less important line | `false` |

Text that's too long ends in an ellipsis. It shows text as it is, so `<b>` appears as `<b>`.

## Api.Ring

A round gauge that starts at the top.

| Property | Type | What it does | At first |
| --- | --- | --- | --- |
| `value` | number | From 0 to 1 | `0` |
| `color` | colour | The filled part | `Api.Theme.accent` |
| `track` | colour | The rest | `Api.Theme.fillStrong` |
| `lineWidth` | number | How thick it is | A tenth of the width |

## Api.Icon

An icon from the person's icon theme.

| Property | Type | What it does | At first |
| --- | --- | --- | --- |
| `name` | text | Its standard name, such as `folder` or `weather-clear` | |
| `tint` | colour | Draws it in one colour | Off |

It's 24 pixels wide until you set `width` and `height`. Names come from the [freedesktop list](https://specifications.freedesktop.org/icon-naming-spec/latest/). For a symbol to tint, use a name ending in `-symbolic`. Not every theme has every icon, so stay with the standard names.

## Api.PushButton

| Property | Type | What it does | At first |
| --- | --- | --- | --- |
| `text` | text | The label | |
| `icon` | text | The name of an icon in front of it | |
| `primary` | bool | The main button of the panel | `false` |
| `enabled` | bool | Can be pressed | `true` |

Signal: `clicked()`. Space and Enter work too.

## Api.Toggle

| Property | Type | What it does | At first |
| --- | --- | --- | --- |
| `checked` | bool | On or off | `false` |

Signal: `toggled(checked)`. The switch doesn't change by itself. Change what `checked` depends on:

```qml
Api.Toggle { checked: prefs.sound; onToggled: on => setPref("sound", on) }
```

## Api.InputField

A text box of one line. The panel needs `takesKeyboard: true`.

| Property | Type | What it does |
| --- | --- | --- |
| `text` | text | What's in it |
| `placeholder` | text | A faint example while it's empty |
| `input` | item | The `TextInput` inside, for things like `input.maximumLength` |

Signal: `accepted()`, when someone presses Enter. Function: `focusInput()` puts the cursor in it.
