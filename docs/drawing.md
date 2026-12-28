# Draw a tile

A tile is about as big as a thumbnail and is looked at hundreds of times a day. This page is about drawing one that stays sharp, at every size and on every side of the screen.

The pieces of code here go inside `Api.Widget { }` in your `Tile.qml`. They use the name `widget`, so the first line in there has to be `id: widget`.

## Start from `size`

`widget.size` is the length of the tile's shorter side. People choose their own icon size, from {{size.icon}} pixels, and icons can grow under the pointer. So nothing in a tile should have a fixed number:

```qml
Api.Label { font.pixelSize: widget.size * 0.4 }
Api.Ring  { anchors.margins: widget.size * 0.1 }
```

Lines are the exception that proves it: use `Math.max(1, widget.size * 0.03)` so a thin line never disappears.

Don't enlarge things with `scale`. It stretches a finished picture, so text turns blurry. Set the real size.

## Line up with the icons

App icons don't fill their slot. `Api.Tile` has the same margin and the same corners as they do, so your widget stands in line. If you draw your own shape, leave 7% on each side.

```qml
Api.Tile {
    anchors.fill: parent
    color: "#4FA3E8"; color2: "#2C6FC0"   // top and bottom
}
```

A tile doesn't have to be a square with something on it. A jar that fills up, a paper crane, a single large digit: anything with a clear outline works.

## Wide tiles

Set `span` in `extension.json` to take up more than one slot, up to {{limits.span}}. On a side dock every tile is one slot wide, so check the room you really have:

```qml
readonly property bool roomy: width > height * 1.5
Row { visible: widget.roomy /* the wide layout */ }
```

[Now playing, wide]({{repo}}/tree/main/extensions/dockock.now-playing-wide) shows only its artwork when there isn't room for the rest.

## Shapes

Import `QtQuick.Shapes` for curves and graphs, and ask for the smooth renderer:

{{code:dockock.load-graph/Tile.qml|            Shape {|                }}}

The [load graph](example-load.md) explains the rest of it.

## Pictures

- SVG stays sharp at every size. For PNG and WebP, draw at 256 pixels.
- Set `sourceSize` to what you show, or a large picture takes memory for nothing.
- `Api.Icon` draws from the person's own icon theme, so your widget fits in with their apps.

## Movement

Move when something happened, then stop. A number that changes can roll over, and a finished timer can swing once.

```qml
Behavior on value { NumberAnimation { duration: 300; easing.type: Easing.OutCubic } }
```

If something has to move all the time, make it slow, and tie it to `active`:

```qml
NumberAnimation on angle { running: widget.active; from: 0; to: 360; duration: 20000; loops: Animation.Infinite }
```

## See it at every size

```sh
dock-ock ext shot
dock-ock ext shot --light
dock-ock ext shot --edge left
```

Then drag the icon size in Settings from one end to the other while `dock-ock ext dev` is running.
