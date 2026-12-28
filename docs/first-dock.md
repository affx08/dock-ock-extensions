# Your first dock

You'll give your dock a new look by changing words in a file. There's no code in this, so it's the easiest way to begin.

![A dock in three separate dark pieces](pic:night-shift)

[Get set up](setup.md) first if you haven't.

## 1. Create it

In your terminal, in the folder where you keep your work, type:

```sh
dock-ock ext new night-shift --dock
```

This makes a folder called `night-shift` with two files in it: `extension.json`, which describes your dock, and `icon.png`, its picture in the marketplace.

## 2. Wear it

```sh
dock-ock ext dev night-shift
```

Your dock changes to the look in the picture above. Leave this terminal open. As long as the command runs, your dock wears the new style, and it changes each time you save the file. Press **Ctrl+C** to stop, and your dock goes back to how it was.

## 3. Change something

Open `extension.json` in your editor, and find `style`:

```json
"style": {
  "shape": "islands",
  "material": "solid",
  "color": { "light": "#F4EDE4", "dark": "#2B2438" },
```

Change `"islands"` to `"arc"` and save. The dock bends.

Every line works the same way: on the left the name of a setting, on the right its value. Try these, and save after each one:

| Change | To | What you'll see |
| --- | --- | --- |
| `"hover": "lift"` | `"hover": "wave"` | The icons move in a wave under the pointer |
| `"indicator": "bar"` | `"indicator": "glow"` | Running apps get a light instead of a bar |
| `"opacity": 0.95` | `"opacity": 0.5` | You can see through the dock |
| `"icon": 48` | `"icon": 64` | Larger icons |

[Dock styles](dock-styles.md) lists every setting and everything you can write there. If you leave one out, it stays as it normally is.

## 4. Colours

A colour is a `#` and six letters or numbers, like `#FF8A5B`. Search the web for *colour picker* to find the code of any colour.

Most colours can be given twice, once for the light theme and once for the dark one:

```json
"color": { "light": "#F4EDE4", "dark": "#2B2438" }
```

## If it doesn't change

This kind of file is called JSON, and it's strict. When something is off, `dock-ock ext check night-shift` says what. It's nearly always one of these:

- Names and words go in double quotes: `"shape": "arc"`. Numbers don't: `"opacity": 0.5`.
- There's a comma between two lines, but none after the last one before a `}`.
- Each `{` needs its `}`.

## Two other ways

**In the playground.** The [playground](../playground/) on this website has a button for every setting. When you like what you see, press **Copy the dock** there, and paste it over the one in your file.

**In Dock-Ock's settings.** Change your dock under **Appearance** until you like it. At the bottom, under **Share this dock**, type a name and press **Save**. Dock-Ock makes the folder and tells you where it is.

## Before you share it

- Try the light theme and the dark one.
- Try the dock on the left and on the right.
- Look at it over a bright wallpaper and a dark one.
- Point at the icons at both ends, where growing icons need the most room.

Then put your name in `extension.json`, draw an icon, and go to [Get it ready](prepare.md).

## Next

{{links:dock-styles|Every shape, material, movement and colour;dock-shaders|Draw the surface yourself, and let it move;qml|Learn the code that widgets need}}
