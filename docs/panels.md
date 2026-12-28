# Build a panel

A panel is what rises when someone clicks your tile. Give it one job, and let it close quickly.

It's a file of its own, such as `Panel.qml`, named under `panel` in `extension.json`. Like every file, it begins with the two `import` lines from [your first widget](first-widget.md).

## Its size comes from what's in it

Set `implicitWidth` and `implicitHeight`. Dock-Ock follows when they change, places the panel beside your tile, and draws glass behind it.

```qml
Api.Panel {
    implicitWidth: 240
    implicitHeight: content.implicitHeight

    Column {
        id: content
        width: parent.width
        spacing: 12
        Api.Label { text: "Counted so far"; soft: true }
        Api.Label { text: count; font.pixelSize: 40; font.weight: Font.DemiBold }
    }
}
```

There's already room around the edge, so you don't need margins of your own. In a panel, fixed numbers are fine.

## Buttons and switches

```qml
Row {
    spacing: 8
    Api.PushButton { text: "Add one"; primary: true; onClicked: add() }
    Api.PushButton { text: "Start over"; onClicked: reset() }
}
Api.Toggle { checked: prefs.sound; onToggled: on => setPref("sound", on) }
```

One `primary` button at most. [Ready-made parts](api-parts.md) lists all of them. For lists, sliders and the like you can also use `QtQuick.Controls.Basic`.

## Typing

A panel doesn't receive the keyboard unless you ask for it, because it takes the keyboard away from the window someone was working in.

```qml
Api.Panel {
    takesKeyboard: true
    implicitWidth: 240; implicitHeight: 32
    Api.InputField {
        width: parent.width
        placeholder: "Add a task"
        Component.onCompleted: focusInput()
        onAccepted: { save(text); text = "" }
    }
}
```

## A shape of your own

Set `glass: false` and draw whatever you like: a sticky note, a cassette, a cloud. Everything outside your drawing stays see-through.

## Long lists

Put a `Flickable` or `ListView` in the panel and stop it from growing past about 420 pixels. A panel taller than the screen can't be used.

```qml
implicitHeight: Math.min(420, list.contentHeight)
ListView { id: list; anchors.fill: parent; clip: true; boundsBehavior: Flickable.StopAtBounds }
```

## Closing

Clicking elsewhere closes a panel, and so does Escape while it has the keyboard. Call `close()` when a choice finishes the job, such as picking a colour. Leave it open when people may want to do it again.
