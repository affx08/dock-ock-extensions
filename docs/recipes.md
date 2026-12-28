# Recipes

Short pieces of code for common needs. Unless it says otherwise, they go inside `Api.Widget { }` in `Tile.qml`, next to your other properties, and they use `id: widget`. Names like `load()` or `toggle()` stand for a function of your own.

## Refresh something regularly

```qml
Timer {
    interval: 15 * 60 * 1000
    running: true; repeat: true; triggeredOnStart: true
    onTriggered: widget.load()
}
```

## A click that does something instead of opening the panel

```qml
opensPanel: false
onClicked: toggle()
actions: [{ id: "more", text: "Show more" }]
onActionTriggered: id => openPanel()
```

## A timer that survives a restart

Store when it ends, not how much is left.

```qml
function start(minutes) { Api.Storage.set("end", Date.now() + minutes * 60000) }
readonly property real left: Math.max(0, end - now)
```

## Count something per day

```qml
function add() {
    const today = new Date().toDateString(), last = Api.Storage.get("done", { day: today, count: 0 });
    Api.Storage.set("done", { day: today, count: last.day === today ? last.count + 1 : 1 });
}
```

## Turn the wheel to change a value

```qml
onScrolled: step => Api.Storage.set("level", Math.max(0, Math.min(10, level + step)))
```

## Different clicks in one wide tile

`clicked` tells you where, measured from the tile's top left corner:

```qml
onClicked: x => x > width / 2 ? next() : playPause()
```

## A tile that changes with the edge

```qml
Row { visible: !widget.vertical /* the wide layout */ }
Column { visible: widget.vertical /* the narrow one */ }
```

## Show progress on the tile

```qml
progress: total > 0 ? done / total : -1   // below 0 hides the bar
badge: waiting                            // 0 hides the number
```

## Open a page

Needs `links`. It only works right after a click or a key press.

```qml
Api.PushButton { text: "Open in the browser"; onClicked: Api.Dock.openLink(item.url) }
```

## Dates and times in the person's language

```qml
now.toLocaleDateString(Qt.locale(), "dddd")          // Monday, Montag, lundi
now.toLocaleTimeString(Qt.locale(), Locale.ShortFormat)
```

## A different colour in each theme

```qml
color: Api.Theme.dark ? "#22315C" : "#4FA3E8"
```

## Your own font

```qml
FontLoader { id: digits; source: "fonts/Digits.ttf" }
Text { font.family: digits.name }
```

Check that the font's license lets you share it.

## An effect

```qml
import QtQuick.Effects

MultiEffect { source: picture; anchors.fill: picture; blurEnabled: true; blur: 0.4 }
```

## See what's going on

```qml
console.log("loaded", JSON.stringify(report))
```

It shows up where `dock-ock ext dev` is running.
