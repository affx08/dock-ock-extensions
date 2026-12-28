# extension.json

Every extension has this file at the top of its folder. It tells Dock-Ock what's inside. `dock-ock ext new` writes one for you, so you only change what you need.

The file is written in JSON. Names and text go in double quotes, numbers and `true` or `false` don't. There's a comma between two entries and none after the last. A list goes in `[ ]`, and a group of fields in `{ }`.

```json
{
  "id": "yourname.water-count",
  "name": "Water count",
  "version": "1.0.0",
  "apiVersion": 1,
  "description": "Counts the glasses of water you drink",
  "author": { "name": "Your name" },
  "license": "MIT",
  "category": "Productivity",
  "icon": "icon.png",
  "screenshots": ["screenshots/dock.png"],
  "permissions": ["notifications"],
  "widgets": [ … ],
  "docks": [ … ]
}
```

| Field | What goes in it |
| --- | --- |
| `id` | Your GitHub name, a dot, and a name for the extension, in lower case. It can't change later |
| `name` | Up to {{limits.name}} characters |
| `version` | Three numbers. Raise it with every update |
| `apiVersion` | `{{apiVersion}}`, the version of the API described here |
| `description` | One sentence, up to {{limits.description}} characters |
| `author` | An object with your `name`, as you want it shown |
| `license` | The license you choose, such as `MIT` |
| `category` | One of: {{categories}} |
| `icon` | A PNG, SVG or WebP under 512 KB. Draw it for 256 × 256 |
| `screenshots` | Up to {{limits.screenshots}} pictures (PNG, JPG or WebP). You need at least one to publish |
| `permissions` | What it needs to do. Leave it out if there's nothing. See [Permissions](permissions.md) |
| `widgets` | Up to {{limits.widgets}} widgets |
| `docks` | Up to {{limits.docks}} docks |

You need at least one widget or one dock.

## A widget

```json
{
  "id": "water",
  "name": "Water count",
  "tile": "Tile.qml",
  "panel": "Panel.qml",
  "span": 1,
  "preferences": [ … ]
}
```

| Field | What goes in it |
| --- | --- |
| `id` | Lower-case letters, numbers and dashes. Don't change it later, or the widget disappears from people's docks |
| `name` | Shown in the menu and in Settings |
| `tile` | The QML file for the dock |
| `panel` | The QML file for the panel. Leave it out if there's none |
| `span` | How many icons wide the tile is, from 1 to {{limits.span}}. On a side dock every tile is one icon wide |
| `preferences` | Up to {{limits.preferences}} settings, described below |

People can add the same widget more than once. Each copy has its own preferences, and all copies share one storage.

## Preferences

Dock-Ock shows these as a form. Your code reads them from `prefs`, by `key`.

| Field | What goes in it |
| --- | --- |
| `key` | Letters and numbers, starting with a letter |
| `title` | The label, up to 60 characters |
| `type` | What kind of setting it is, listed below |
| `default` | The value until someone changes it |
| `options` | For `choice` only: a list of `{ "value": …, "title": … }` |
| `placeholder` | For text: a faint example |

The types are `text`, `password`, `number`, `toggle`, `choice` and `color`. [Give it settings](preferences.md) shows what each looks like and what your code gets.

Ask for as little as you can. A widget that works before anyone opens its settings is a better widget.

## A dock

```json
{ "id": "night-shift", "name": "Night shift", "style": { … } }
```

`style` is described in [Dock styles](dock-styles.md).

## Files

An extension can hold up to {{limits.files}} files and {{limits.megabytes}} MB. These types are allowed: {{fileTypes}}. Files named `LICENSE` and `qmldir` are fine too.
