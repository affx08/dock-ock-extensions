# Your first dock

There are three ways to make a dock. All end with the same kind of folder.

## The quick way: from Settings

1. Open Dock-Ock's Settings, then **Appearance**. Pick the dock closest to what you want.
2. Change its shape, material, colours, movement and icons until you like it.
3. At the bottom, under **Share this dock**, type a name and press **Save**.

Dock-Ock makes a folder for you and tells you where it is. Put your GitHub name in its `extension.json`, draw an icon, and go to [Publishing](publish.md).

## On this website

The [playground](../playground/) shows every change on a dock you can touch, and writes the `style` for you. Run `dock-ock ext new night-shift --dock`, then paste it over the one in `extension.json`.

## By hand

```sh
dock-ock ext new night-shift --dock
dock-ock ext dev night-shift
```

Your dock takes on the new style while the command runs, and goes back to how it was when you stop it. Open `extension.json` and change `style`:

```json
"style": {
  "shape": "islands",
  "material": "solid",
  "color": { "light": "#F4EDE4", "dark": "#2B2438" },
  "opacity": 0.95,
  "hover": "lift",
  "indicator": "bar",
  "indicatorColor": "#FF8A5B",
  "size": { "icon": 48, "padding": 8, "spacing": 6, "edgeGap": 10, "roundness": 0.4 }
}
```

Save, and the dock changes. You only list what differs from the normal dock. [Dock styles](dock-styles.md) has every setting.

## Make it hold up

- Try light and dark. Most colours can be given for both.
- Try the left and right edges.
- Look at it over a bright wallpaper and a dark one.
- Point at the icons at the ends, where growing icons need the most room.

## Going further

- Add `texture`, a small picture that repeats across the dock.
- Add `shader` to draw the dock's surface yourself, moving if you like. See [Shaders for docks](dock-shaders.md).
