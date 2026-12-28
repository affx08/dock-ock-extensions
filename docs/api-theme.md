# Api.Theme

Use these colours and your widget fits light and dark by itself. They change while your widget runs, and everything that uses them follows.

| Name | What it's for | Light | Dark |
| --- | --- | --- | --- |
| `dark` | `true` in the dark theme | `false` | `true` |
| `text` | Text | `#1D1D1F` | `#F5F5F7` |
| `textSoft` | The less important line | 58% of `text` | 62% of `text` |
| `textFaint` | Hints and placeholders | 28% of `text` | 32% of `text` |
| `fill` | Backgrounds of buttons and boxes | 5.5% black | 9% white |
| `fillStrong` | The same, pointed at | 10% black | 16% white |
| `line` | Thin lines and borders | 8% black | 10% white |
| `accent` | The highlight colour | The person's | The person's |

These are the same in both themes:

| Name | Colour |
| --- | --- |
| `red` | `#FF3B30` |
| `orange` | `#FF9F0A` |
| `yellow` | `#FFD60A` |
| `green` | `#30D158` |
| `blue` | `#0A84FF` |
| `purple` | `#BF5AF2` |

They're meant for shapes: rings, bars, dots. As text on a light background, yellow, orange and green are hard to read.

## Where the theme applies

`Api.Theme` describes the dock's theme, and `Api.Tile` and the panel's glass follow it. If you paint a tile in a colour of your own, choose the text colour yourself as well:

```qml
Api.Tile { color: "#4FA3E8"; Api.Label { color: "white" } }
```

## Make a shade

```qml
Qt.alpha(Api.Theme.accent, 0.28)      // see-through
Qt.darker(prefs.paper, 1.08)          // a little darker
```
