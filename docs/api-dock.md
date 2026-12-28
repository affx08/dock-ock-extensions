# Api.Dock

What your widget can ask the dock to do. Each of these needs a [permission](permissions.md).

## Going online

Needs `network:<site>` for every site.

| Function | What it does |
| --- | --- |
| `fetchJson(url, done, failed)` | Loads JSON and calls `done(data)`. Calls `failed(reason)` if it can't |
| `fetch(url, done, failed)` | The same for text |

```qml
Api.Dock.fetchJson("https://api.example.com/today",
    data => widget.today = data,
    why => widget.problem = why)
```

[Use data from the internet](online.md) shows how to do this well.

## notify

`notify(title, body)` shows a notification. Needs `notifications`. At most 5 a minute; more are dropped.

```qml
Api.Dock.notify("Time for a break", "5 minutes off")
```

## After a click

These three only work just after someone clicked or typed in your widget. They can't run by themselves.

| Function | What it does | Permission |
| --- | --- | --- |
| `openLink(url)` | Opens a web page or a `mailto:` link | `links` |
| `launchApp(id)` | Starts an app by its desktop id, such as `org.kde.konsole` | `apps` |
| `copy(text)` | Puts text on the clipboard | `clipboard` |

If you have to fetch something first, fetch it early and keep it ready, so the click only has to open it.

## apiVersion

`Api.Dock.apiVersion` is the version of the API that's running, now `{{apiVersion}}`.
