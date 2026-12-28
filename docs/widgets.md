# Tiles and panels

A widget is written in QML, the language of Qt Quick. If you're new to it, Qt's [introduction to QML](https://doc.qt.io/qt-6/qmlapplications.html) covers the basics in an hour or so. This page covers what Dock-Ock adds.

Start every file with these lines:

```qml
import QtQuick
import DockOck.Api as Api
```

You can also import {{imports}}.

## Api.Widget: the tile

`Tile.qml` has an `Api.Widget` at the top. Draw anything inside it.

### What you can read

| Property | What it tells you |
| --- | --- |
| `size` | The length of the tile's shorter side. Size everything from it |
| `width`, `height` | The whole tile. Wider than `size` when `span` is above 1 |
| `prefs` | The preferences, by key |
| `hovered` | The pointer is on the tile |
| `panelOpen` | Your panel is open |
| `edge` | `"bottom"`, `"left"` or `"right"` |
| `vertical` | The dock is on a side |
| `active` | The dock can be seen. Stop animations and timers you don't need when it's `false` |

### What you can set

| Property | What it does | At first |
| --- | --- | --- |
| `tooltip` | The label shown above the tile | The widget's name |
| `badge` | A number in the corner, hidden at 0 | `0` |
| `progress` | A progress bar from 0 to 1. Below 0 hides it | `-1` |
| `indicator` | The mark that running apps have | `false` |
| `opensPanel` | A click opens the panel | `true` |
| `actions` | Entries for the right-click menu, such as `[{ id: "reset", text: "Start over" }]`. Add `enabled: false` to grey one out | none |

### What you can respond to

| Signal | When |
| --- | --- |
| `clicked(x, y)` | A click. If there's a panel, it opens as well, unless `opensPanel` is `false` |
| `middleClicked()` | A click with the wheel |
| `scrolled(step)` | A turn of the wheel: 1 or -1 |
| `actionTriggered(id)` | Someone chose one of your `actions` |

### What you can call

| Function | What it does |
| --- | --- |
| `openPanel()`, `closePanel()` | Opens or closes your panel |
| `setPref(key, value)` | Changes a preference, as if it was changed in Settings |

## Api.Panel: what rises from the dock

`Panel.qml` has an `Api.Panel` at the top. Its `implicitWidth` and `implicitHeight` are the panel's size, and it follows when they change. Dock-Ock draws the glass behind it.

```qml
Api.Panel {
    id: panel
    implicitWidth: 260
    implicitHeight: content.implicitHeight
    Column {
        id: content
        width: parent.width
        // …
    }
}
```

| Property | What it does | At first |
| --- | --- | --- |
| `glass` | Draws glass behind the panel. Turn it off to draw your own shape | `true` |
| `takesKeyboard` | The panel receives typing. Needed for text boxes | `false` |
| `prefs`, `edge`, `vertical`, `active` | The same as for a tile | |

`close()` closes it, and `setPref(key, value)` works here too.

A panel is created each time it opens and removed when it closes, so keep anything that must last in [storage](services.md). A tile is there all the time, which makes it the right place for timers and for fetching.

## Ready-made parts

You don't have to use these. They follow the dock's theme, so they save you work.

| Part | What it is | Properties |
| --- | --- | --- |
| `Api.Tile` | The rounded square behind most widgets. It lines up with app icons | `color`, `color2` (bottom), `radius`, `borderColor` |
| `Api.Label` | Text in the dock's colour | All of `Text`, plus `soft` |
| `Api.Ring` | A round gauge | `value` (0 to 1), `color`, `track`, `lineWidth` |
| `Api.Icon` | An icon from the person's icon theme | `name`, and `tint` to draw it in one colour |
| `Api.PushButton` | A button | `text`, `icon`, `primary`; signal `clicked()` |
| `Api.Toggle` | A switch | `checked`; signal `toggled(checked)` |
| `Api.InputField` | A text box | `text`, `placeholder`; signal `accepted()`; function `focusInput()` |

Icon names come from the [freedesktop list](https://specifications.freedesktop.org/icon-naming-spec/latest/), such as `folder` or `weather-clear`. For a symbol to tint, use a name ending in `-symbolic`.

## Api.Theme

Use these colours and your widget fits light and dark by itself.

| Name | What it's for |
| --- | --- |
| `dark` | `true` in the dark theme |
| `text`, `textSoft`, `textFaint` | Text, from strong to faint |
| `fill`, `fillStrong` | Backgrounds of buttons and boxes |
| `line` | Thin lines and borders |
| `accent` | The highlight colour |
| `red`, `orange`, `yellow`, `green`, `blue`, `purple` | Clear colours that work on both themes |

## More than one file

- Another `.qml` file in the same folder is a component: `Bar.qml` is used as `Bar { }`.
- Put plain functions in a `.js` file that starts with `.pragma library`, and import it with `import "sums.js" as Sums`.
- Pictures and fonts are loaded by their path: `source: "images/sun.svg"`.
- Data has to be a `.js` file, because `XMLHttpRequest` can't open local files. Write `const words = [ … ];` instead of using a JSON file.
