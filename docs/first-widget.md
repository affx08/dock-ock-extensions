# Your first widget

You'll make a widget that counts your clicks, change it while it runs, and give it a setting.

## 1. Create it

```sh
dock-ock ext new water-count
```

This makes a folder with everything a widget needs:

| File | What it is |
| --- | --- |
| `extension.json` | Its name, its permissions, and which widgets it holds |
| `Tile.qml` | What sits in the dock |
| `Panel.qml` | What rises from the dock |
| `icon.png` | Its picture in the marketplace |

Open `extension.json` and change `yourname` in the `id` to your GitHub name in lower case. Change `author` too. The first part of the `id` shows that the extension is yours, so nobody else can publish an update to it.

## 2. Run it

With Dock-Ock running:

```sh
dock-ock ext dev water-count
```

The widget appears in your dock. Click it and it counts. Right-click it and you'll find the actions from `Tile.qml`. Leave the command running: it prints anything your code logs, and errors with the file and line. Press Ctrl+C to stop, and the widget leaves your dock again.

## 3. Change it

Open `Tile.qml`. This is the part that draws:

```qml
Api.Tile {
    anchors.fill: parent
    Api.Label {
        anchors.centerIn: parent
        text: widget.count
        font.pixelSize: widget.size * 0.4
    }
}
```

Put a ring around the number that fills up at eight glasses. Add this next to the label, inside `Api.Tile`:

```qml
Api.Ring {
    anchors.fill: parent
    anchors.margins: widget.size * 0.1
    value: widget.count / 8
    color: Api.Theme.blue
}
```

Save the file. The dock shows the ring at once.

Notice that sizes are a share of `widget.size`. People choose their own icon size, so never use fixed numbers in a tile. In a panel, fixed numbers are fine.

## 4. Remember things

The count survives a restart because it's kept in storage:

```qml
property int count: Api.Storage.get("count", 0)
onClicked: Api.Storage.set("count", count + prefs.step)
```

The tile and the panel share the same storage. Each listens for changes, so they always agree:

```qml
Connections {
    target: Api.Storage
    function onChanged() { widget.count = Api.Storage.get("count", 0) }
}
```

## 5. Give it a setting

Settings are listed in `extension.json`, and Dock-Ock builds the form. Add the goal to `preferences`:

```json
"preferences": [
  { "key": "step", "title": "Count by", "type": "number", "default": 1 },
  { "key": "goal", "title": "Glasses a day", "type": "number", "default": 8 }
]
```

Then use it: `value: widget.count / Math.max(1, widget.prefs.goal)`. Right-click the widget and choose its settings to try it.

## 6. Look at it properly

```sh
dock-ock ext shot water-count
dock-ock ext shot water-count --light --pref goal=4
```

This saves pictures of the tile and the panel. Check both themes, and try your dock on the left edge as well.

## 7. Check it

```sh
dock-ock ext check water-count
```

It lists anything that would stop it from being accepted. When it says there are no problems, you're ready for [Publishing](publish.md).

## Next

- [Tiles and panels](widgets.md): everything a widget can do
- [Data and services](services.md): storage, the internet, media, system load
- [Recipes](recipes.md): short answers to common needs
