# QML from zero

Widgets are written in QML, a language for describing what's on the screen. This page teaches the part you need, in ten small steps. You don't have to know any programming.

Every example is a whole file. Paste it, save it, and look at your dock.

## Before you start

[Get set up](setup.md) first. Then make a widget to practise on, and run it:

```sh
dock-ock ext new practice
dock-ock ext dev practice
```

A tile with a **0** appears at the end of your dock. Leave the terminal open. In your editor, open the file `Tile.qml` in the folder `practice`. For each step, replace everything in that file and save it.

## 1. A box

```qml Tile.qml
import QtQuick
import DockOck.Api as Api

Api.Widget {
    Rectangle {
        anchors.fill: parent
        color: "tomato"
        radius: 12
    }
}
```

![A red square with round corners](pic:qml-1)

Read it from the top:

- The two `import` lines say which toolboxes you use. `QtQuick` has shapes and text. `DockOck.Api` has everything that belongs to the dock. Every file starts with them.
- `Api.Widget` is your tile. Everything between its `{` and its `}` is inside it.
- `Rectangle` is a box inside the tile.
- `color: "tomato"` is a **property**: a name, a colon and a value. It describes the thing it's written in.

Change `"tomato"` to `"gold"` and `12` to `40`, and save. That's all there is to QML: things inside things, each with properties.

## 2. Values

There are four kinds of value you'll use all the time:

| Kind | Looks like | Watch out |
| --- | --- | --- |
| Text | `"Hello"` | Always in quotes |
| Number | `12` or `0.5` | No quotes. A point, not a comma |
| Yes or no | `true` or `false` | No quotes |
| Colour | `"tomato"` or `"#4FA3E8"` | In quotes. The second is a code that any colour picker gives you |

Capital letters matter. `color` works, `Color` doesn't.

## 3. One thing on another

```qml Tile.qml
import QtQuick
import DockOck.Api as Api

Api.Widget {
    Rectangle {
        anchors.fill: parent
        color: "#4FA3E8"
        radius: 12

        Text {
            anchors.centerIn: parent
            text: "Hi"
            color: "white"
        }
    }
}
```

![A blue square with the word Hi in the middle](pic:qml-3)

`Text` is written inside `Rectangle`, so it's drawn on top of it. The box is now the text's **parent**.

`anchors` attach a thing to another one, so you don't have to count pixels:

| Write | And it |
| --- | --- |
| `anchors.fill: parent` | Covers its parent |
| `anchors.centerIn: parent` | Sits in the middle of it |
| `anchors.margins: 6` | Leaves space around it, together with `fill` |

The spaces at the start of a line are only there for you. They show what's inside what.

## 4. Give it a name

People choose how large their icons are. Your text should grow with them, so it has to ask the tile for its size. To ask something, you first give it a name, with `id`:

```qml Tile.qml
import QtQuick
import DockOck.Api as Api

Api.Widget {
    id: widget

    Api.Tile {
        anchors.fill: parent

        Api.Label {
            anchors.centerIn: parent
            text: "Hi"
            font.pixelSize: widget.size * 0.4
        }
    }
}
```

![A dark tile with a large Hi](pic:qml-4)

`widget.size` means *the size of the thing called widget*. `*` is times, so the text is four tenths of the tile. You can also use `+`, `-` and `/` for divided by.

The box and the text have changed as well. `Api.Tile` is a box that lines up with the other icons, and `Api.Label` is text in the dock's own colours. [Ready-made parts](api-parts.md) lists more like these.

## 5. Rules, not orders

What comes after a colon can be a sum or a question, and it **stays true**. When the answer changes, the screen changes with it:

```qml Tile.qml
import QtQuick
import DockOck.Api as Api

Api.Widget {
    id: widget

    Api.Tile {
        anchors.fill: parent

        Api.Label {
            anchors.centerIn: parent
            text: widget.hovered ? "Oh!" : "Hi"
            font.pixelSize: widget.size * 0.4
        }
    }
}
```

Point at the tile and it says **Oh!** Move away and it says **Hi** again.

`widget.hovered` is `true` while the pointer is on the tile. The line reads: *is the pointer here? If so* `"Oh!"`*, otherwise* `"Hi"`. The question comes before `?`, the answer for yes before `:`, and the answer for no after it.

## 6. Remember and react

To count something you need a property of your own. You make one with the word `property`, the kind of value, a name and what it is at first:

```qml Tile.qml
import QtQuick
import DockOck.Api as Api

Api.Widget {
    id: widget
    opensPanel: false

    property int count: 0
    onClicked: count = count + 1

    Api.Tile {
        anchors.fill: parent

        Api.Label {
            anchors.centerIn: parent
            text: widget.count
            font.pixelSize: widget.size * 0.4
        }
    }
}
```

![A dark tile with a zero](pic:qml-6)

Click it. Each click adds one.

- `property int count: 0` makes a whole number called `count`. Use `real` for numbers like 0.5, `string` for text, `bool` for `true` or `false`, and `var` for anything else.
- `onClicked:` is different from the lines so far. It isn't a rule but an **order**, and it's carried out at each click. Names that begin with `on` all work like that.
- `count = count + 1` puts a new value in `count`. The label shows `widget.count`, so it follows by itself. You'll often see it written as `count += 1`, which means the same.
- `opensPanel: false` stops the click from opening the panel too.

So there's one thing to keep apart. **`:` describes, `=` changes.** Use `:` for properties. Use `=` only inside something that happens, like a click.

## 7. More than one order

Put several orders between `{` and `}`, one on each line. `if` carries out what follows only when something is so:

```qml Tile.qml
import QtQuick
import DockOck.Api as Api

Api.Widget {
    id: widget
    opensPanel: false
    tooltip: count + " of 3"

    property int count: 0

    function addOne() {
        count = count + 1
        if (count > 3) {
            count = 0
        }
    }

    onClicked: addOne()

    Api.Tile {
        anchors.fill: parent

        Api.Label {
            anchors.centerIn: parent
            text: widget.count
            font.pixelSize: widget.size * 0.4
        }
    }
}
```

After three it starts again at zero. A **function** is a list of orders with a name. `addOne()` with its brackets means *do that now*.

`+` also joins text: `count + " of 3"` gives `2 of 3`. The space inside the quotes is needed, or you'd read `2of 3`.

To compare, use `>` for more than, `<` for less than, `===` for the same and `!==` for not the same. `&&` means *and*, `||` means *or*.

## 8. Rows and copies

`Row` puts things next to each other, `Column` puts them below each other. `Repeater` makes copies:

```qml Tile.qml
import QtQuick
import DockOck.Api as Api

Api.Widget {
    id: widget
    opensPanel: false

    property int count: 1
    onClicked: count = count === 3 ? 0 : count + 1

    Api.Tile {
        anchors.fill: parent

        Row {
            anchors.centerIn: parent
            spacing: widget.size * 0.06

            Repeater {
                model: 3

                Rectangle {
                    width: widget.size * 0.16
                    height: width
                    radius: width / 2
                    color: index < widget.count ? "#FFC94D" : "#55565E"
                }
            }
        }
    }
}
```

![Three dots in a row, the first one yellow](pic:qml-8)

`model: 3` asks for three copies. Each one knows its own number, `index`, and counting starts at **0**: the three dots are 0, 1 and 2. With `count` at 1, only dot 0 is yellow. A `Rectangle` whose `radius` is half its width is a circle.

## 9. Things that happen on their own

A `Timer` does something after a while. This is a clock:

```qml Tile.qml
import QtQuick
import DockOck.Api as Api

Api.Widget {
    id: widget

    property date now: new Date()

    Timer {
        interval: 1000
        running: true
        repeat: true
        onTriggered: widget.now = new Date()
    }

    Api.Tile {
        anchors.fill: parent

        Api.Label {
            anchors.centerIn: parent
            text: Qt.formatTime(widget.now, "hh:mm")
            font.pixelSize: widget.size * 0.3
        }
    }
}
```

`interval` is in thousandths of a second, so 1000 is one second. `new Date()` is the time right now, and `Qt.formatTime` turns it into text.

## 10. Notes to yourself

Anything after `//` is for people. The computer skips it.

```qml
color: "tomato"   // warm, but not alarming
```

You can put `//` in front of a line to switch it off for a moment. That's a good way to find out which line causes trouble.

## When it breaks

It will, for everyone, many times a day. The tile turns into your extension's icon with a small orange exclamation mark, and the terminal says what's wrong:

```txt
problem   Tile.qml:25 Api.Lable is not a type
```

The number is the line to look at: line 25 of `Tile.qml`. Here, `Label` is spelled wrong. The most common slips are:

- A missing `}`. The message says *Expected token `}'* and names the last line, but the gap can be anywhere above.
- A missing quote at the end of a text.
- A capital letter that should be small, or the other way round.
- A property that belongs to something else. Text has `font.pixelSize`, a box doesn't.

[When something goes wrong](troubleshooting.md) explains how to read a message, and lists the ones you may meet.

## The signs, all together

| Sign | What it means |
| --- | --- |
| `{ }` | What's inside something, or a list of orders |
| `name: value` | This is so, and stays so |
| `name = value` | Change it, now |
| `a.b` | The `b` that belongs to `a` |
| `yes ? a : b` | `a` if it's so, otherwise `b` |
| `do()` | Carry out the function `do` |
| `x => x + 1` | A short function. It's handed `x` and gives back `x + 1` |
| `[1, 2, 3]` | A list |
| `// words` | A note for people |

You now know enough to build a widget of your own.

{{links:first-widget|Put it together: a widget that counts your glasses of water;recipes|Short pieces of code for common needs;api-parts|Labels, buttons, rings and icons to use}}
