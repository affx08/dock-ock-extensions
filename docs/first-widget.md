# Your first widget

You'll make a widget that counts the glasses of water you drink. It starts as a plain counter. Then you'll add a setting for how many glasses you want, a ring that fills up, and words of your own.

![The finished widget in a dock. A blue ring around the number 3, with the label “3 of 8 glasses”](pic:water-ring)

[Get set up](setup.md) first if you haven't. If words like *property* and *id* are new to you, do [QML from zero](qml.md) before this.

## 1. Create it

In your terminal, in the folder where you keep your work, type:

```sh
dock-ock ext new water-count
```

This makes a folder called `water-count` with a small working widget in it:

| File | What it is |
| --- | --- |
| `extension.json` | The label on the box: its name, who made it and what it holds |
| `Tile.qml` | What sits in the dock |
| `Panel.qml` | What rises from the dock when the widget opens |
| `icon.png` | Its picture in the marketplace |

## 2. Put your name on it

Open `extension.json` in your editor. Near the top you'll find these two lines, with some others between them:

```json
"id": "yourname.water-count",
"author": { "name": "Your name" },
```

In the `id`, replace `yourname` with your GitHub name in lower case. If you don't have one yet, use any name, and change it before you publish. In `author`, write your name as you want people to see it. Save the file.

This kind of file is called JSON, and it's strict: names and text go in double quotes, and there's a comma between two lines but none after the last.

## 3. Run it

Make sure Dock-Ock is on your screen. Then:

```sh
dock-ock ext dev water-count
```

A tile with a **0** appears at the end of your dock. Click it three times.

![The starter widget in a dock, showing the number 3](pic:water-start)

You have a working widget. Keep this terminal open: as long as the command runs, your widget is in the dock, and each time you save a file it's loaded again. If something is wrong with your code, this is where you'll read about it.

When you want to stop, press **Ctrl+C** in the terminal. The widget leaves your dock, and your files stay.

## 4. Look inside

Open `Tile.qml`. It has three parts.

**What it remembers.** The number of clicks:

{{code:water-count/Tile.qml|property int count|property int count}}

`Api.Storage` keeps values when the computer is turned off. This line says: *read `count` from storage, and if there's nothing yet, use 0*.

**What happens.** When you click:

{{code:water-count/Tile.qml|onClicked:|onClicked:}}

It saves the old number plus `prefs.step`. `step` is a setting, and it's 1 until somebody changes it.

Saving is one thing, showing is another. This part listens for changes in storage, and reads the new number:

{{code:water-count/Tile.qml|    Connections {|    }}}

It looks like a detour. It's there because the panel can change the number too, and this way both always show the same.

**What it looks like.** Everything inside `Api.Tile`. For now, that's one label with the number.

## 5. Add a setting

How many glasses a day? That's different for everyone, so make it a setting. Settings are listed in `extension.json`, under `preferences`. There's one already. Put a comma after it, and add the second:

{{code:water-count/extension.json|      "preferences"|      ]}}

Save. Dock-Ock makes the form for you. Right-click your widget and choose **Widget settings…**, then scroll down to **Water count**:

![The settings of the widget, with the fields “Count by” and “Glasses a day”](pic:water-settings)

`key` is the name you use in your code, `title` is what people read, and `default` is the value until somebody changes it.

## 6. Add a ring

Now show how far along you are. Find this line in `Tile.qml`:

```qml
        Api.Label {
```

Paste the ring **above** it:

{{code:water-count/Tile.qml|        Api.Ring {|        }}}

Save, and look at your dock. With three glasses out of eight, the ring is a bit less than half full. Click once more and it grows.

What the lines say:

- `anchors.fill` and `anchors.margins`: as large as the tile, with a tenth of space around it.
- `value`: how full the ring is, from 0 for empty to 1 for full. Three glasses out of eight is 3 divided by 8.
- `Math.max(1, …)` takes the larger of the two numbers. Nothing can be divided by 0, so if someone sets their goal to 0, it uses 1.
- `color`: a blue that looks right in the light theme and the dark one.

Sizes in a tile are always a part of `widget.size`, because people choose how large their icons are.

Go back to the settings, change the goal to 4, and watch the ring.

## 7. Use your own words

In `Tile.qml`, find `tooltip`. That's the label you see when you point at the widget. Change it to:

{{code:water-count/Tile.qml|tooltip:|tooltip:}}

`+` joins the pieces, so it reads *3 of 8 glasses*.

Then open `Panel.qml` and find the label with `Counted so far`. Replace that line with:

{{code:water-count/Panel.qml|Api.Label { text: panel.count >=|Api.Label { text: panel.count >=}}

`>=` means *at least*. Once you reach your goal, the panel says *Well done!*. In the same file, change `"Add "` on the button to `"Drink "`.

Save, right-click the widget and choose **Open panel**:

![The panel of the widget above the dock, with the number 3 and two buttons](pic:water-panel)

## 8. Compare

If yours does something else, compare it with the finished files.

{{code:water-count/Tile.qml|import QtQuick|^}}}

{{code:water-count/Panel.qml|import QtQuick|^}}}

You can also [open the finished folder on GitHub]({{repo}}/tree/main/docs/examples/water-count).

## 9. Check it

Open a second terminal, go to the same folder, and ask Dock-Ock what it thinks:

```sh
dock-ock ext check water-count
```

*No problems found* means it follows the marketplace's rules. This looks at your files but doesn't run them, so keep an eye on the terminal with `ext dev` as well.

You can also take pictures of your widget, in both themes:

```sh
dock-ock ext shot water-count
dock-ock ext shot water-count --light
```

They're saved in a new folder called `shots`.

## What you did

You made a widget that remembers, shows, reacts and has a setting. Every widget in the marketplace is made of these same parts.

To practise, try one of these:

- Give the ring another colour, such as `Api.Theme.green`.
- Make the number disappear when the goal is reached, and show `"✓"` instead. You need one `?` and one `:`.
- Turn the counter into one for something else: books, push-ups, days without rain.

## Next

{{links:drawing|Make the tile look the way you want;panels|Lists, buttons and typing in a panel;online|Show something from the internet;prepare|Get it ready to publish}}
