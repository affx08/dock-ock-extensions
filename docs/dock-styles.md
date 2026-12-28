# Dock styles

A dock's `style` in `extension.json` is a list of settings. Leave out anything that should stay as it normally is.

## Shape and movement

{{dockChoices}}

## Colours

Write colours as `#RRGGBB`, or `#RRGGBBAA` to make them see-through (`FF` is solid, `00` is invisible). `"accent"` uses the person's highlight colour. Give one colour, or one for each theme:

```json
"color": "#14438C"
"color": { "light": "#F4EDE4", "dark": "#2B2438" }
```

| Setting | What it colours |
| --- | --- |
| `color` | The dock |
| `color2` | Its lower part, for a gradient |
| `border` | The line around it |
| `glow` | The light around it |
| `ink` | Separators, labels and dots |
| `iconBackground` | The shape behind each icon, with `iconShape` |
| `iconTint` | Colours the icons themselves |
| `indicatorColor` | The marks of running apps |

## Amounts

{{dockNumbers}}

Each material brings its own colours and amounts, so begin with the material and change only what you need.

## Sizes

These go inside `size`. Choosing the dock sets them, and people can change them afterwards.

{{dockSizes}}

## Files

| Setting | What it is |
| --- | --- |
| `texture` | A PNG, WebP, JPG or SVG in your folder that repeats across the dock. It has to join up with itself at the edges |
| `shader` | A `.frag` file that draws the dock's surface. See [Shaders for docks](dock-shaders.md) |

If both are there, the shader is used.

## Things that look good

- Keep the contrast up. App icons come in every colour, so calm surfaces work best.
- `magnify` and `wave` need space between icons. `glow` and `lift` suit tight docks.
- A `bar` or a `notch` touches the edge of the screen, so `edgeGap` does nothing there.
- If you use an `iconShape`, set `iconScale` around 0.7 so icons fit inside it.
