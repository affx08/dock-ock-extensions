# Data and services

Everything here comes from `import DockOck.Api as Api`. Some of it needs a [permission](permissions.md) in `extension.json`.

## Api.Storage

Keeps values between restarts. No permission needed.

| Function | What it does |
| --- | --- |
| `get(key, fallback)` | Reads a value, or gives `fallback` when there's none |
| `set(key, value)` | Saves text, a number, `true` or `false`, a list or an object |
| `remove(key)` | Deletes a value |
| `keys()` | Lists the keys |

The signal `changed(key)` tells you when something was saved or removed, by the tile, the panel, or another copy of the widget.

Storage holds up to 1 MB. When it's full, `set` returns `false` and saves nothing. It's deleted when someone removes the extension.

## Api.Dock

| Function | What it does | Permission |
| --- | --- | --- |
| `fetchJson(url, done, failed)` | Loads JSON and calls `done(data)`. Calls `failed(reason)` if it can't | `network:<site>` |
| `fetch(url, done, failed)` | The same for text | `network:<site>` |
| `notify(title, body)` | Shows a notification. At most 5 a minute | `notifications` |
| `openLink(url)` | Opens a web page or a `mailto:` link | `links` |
| `launchApp(id)` | Starts an app by its desktop id, such as `org.kde.konsole` | `apps` |
| `copy(text)` | Puts text on the clipboard | `clipboard` |

`openLink`, `launchApp` and `copy` only work just after someone clicked or typed in your widget. They can't run by themselves.

```qml
Api.Dock.fetchJson("https://api.example.com/today",
    data => widget.today = data,
    why => widget.problem = why)
```

For anything beyond a simple request, such as sending data or setting headers, use `XMLHttpRequest`. The same permission covers it. `Image` can load pictures from sites you listed too.

Always handle failure. People close their laptops and lose their connection, and a tile that says nothing is better than one that shows old numbers as if they were new.

## Api.System

Needs `system`. Updates every couple of seconds.

| Property | What it tells you |
| --- | --- |
| `cpu` | Processor load, 0 to 1 |
| `memory` | Memory in use, 0 to 1 |
| `hasBattery` | There is a battery |
| `battery` | Its charge in percent |
| `charging` | It's plugged in and charging |

## Api.Media

Needs `media`. This is whichever player the dock is following.

| Property | What it tells you |
| --- | --- |
| `available` | There is a player |
| `playing` | It's playing |
| `title`, `artist`, `album`, `player` | What it says about itself. Any of them can be empty |
| `artwork` | The cover, for an `Image` |
| `position`, `length` | In milliseconds |
| `canNext`, `canPrevious` | Whether it can skip |

| Function | What it does |
| --- | --- |
| `playPause()`, `next()`, `previous()` | Controls the player |
