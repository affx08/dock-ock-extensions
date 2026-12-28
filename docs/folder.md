# What's in the folder

An extension is one folder. Only `extension.json` has a fixed name and place. The rest is up to you, as long as `extension.json` says where it is.

```
water-count/
  extension.json        its name, permissions, widgets and docks
  icon.png              its picture in the marketplace
  Tile.qml              what sits in the dock
  Panel.qml             what rises from it
  Glass.qml             a component of your own
  sums.js               plain functions
  images/drop.svg       pictures
  fonts/Digits.ttf      a font
  screenshots/dock.png  what people see in the marketplace
  LICENSE               the full text of your license, if it needs one
```

## What each file is for

| File | Needed | What to know |
| --- | --- | --- |
| `extension.json` | Always | [Every field is explained here](extension-json.md) |
| An icon | Always | PNG, SVG or WebP. The [icon template](resources.md) has the right margins |
| A tile | For a widget | A QML file with `Api.Widget` at the top |
| A panel | If there is one | A QML file with `Api.Panel` at the top |
| Screenshots | To publish | The real thing, in a dock. `dock-ock ext shot` makes them |
| A `.frag` file | For a dock with a [shader](dock-shaders.md) | Send the source. The marketplace compiles it |
| `qmldir` | Rarely | Only for a singleton shared by your files |

## Your own components

Another `.qml` file in the same folder is a component. `Bar.qml` is used as `Bar { }`, and you give it properties like any other item:

```qml
// Bar.qml
import QtQuick
import DockOck.Api as Api

Rectangle {
    id: bar
    property real value: 0
    height: 8; radius: 4
    color: Api.Theme.fillStrong
    Rectangle { width: parent.width * bar.value; height: parent.height; radius: 4; color: Api.Theme.accent }
}
```

## Plain functions

Put them in a `.js` file that starts with `.pragma library`:

```js
.pragma library
function minutes(ms) { return Math.ceil(ms / 60000) }
```

Import it with a name that starts with a capital: `import "sums.js" as Sums`, then `Sums.minutes(left)`. JavaScript modules, the ones with `export`, can't be used.

## Data

Data has to be a `.js` file as well, because local files can't be opened from code. Write `const words = [ … ];` instead of using a JSON file.

## What can't be in it

{{fileTypes}} are the file types you can use, along with files named `LICENSE` and `qmldir`. A folder can hold up to {{limits.files}} files and {{limits.megabytes}} MB. Hidden folders and links to other files aren't allowed.
