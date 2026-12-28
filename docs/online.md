# Use data from the internet

Many services on the internet answer programs as well as people. You ask an address, and it sends back data instead of a page. Such a service is called a web API. The [weather example](example-weather.md) is a finished widget that uses one.

## 1. Ask for the site

Name each site in `extension.json`, without `https://`. People see the list before they install.

```json
"permissions": ["network:api.open-meteo.com"]
```

## 2. Fetch it

```qml
Api.Dock.fetchJson("https://api.example.com/today",
    data => widget.today = data,
    why => widget.problem = why)
```

The first line is the address. The second runs when the answer is there, and `data` is what came back. The third runs when it didn't work, and `why` says what happened. The answer takes a moment, and your widget carries on in the meantime.

Here, `today` and `problem` are two properties you add to your tile:

```qml
property var today: null
property string problem: ""
```

Do this in the tile. It's there all the time, while a panel comes and goes.

## 3. Keep the last answer

People close their laptops, take trains and lose their connection. Save what you got and when, so there's something to show at once:

```qml
property var report: Api.Storage.get("report", null)

function load() {
    Api.Dock.fetchJson(url, data => {
        problem = "";
        report = { data: data, at: Date.now() };
        Api.Storage.set("report", report);
    }, why => problem = why);
}
```

Say when it's from if it's old. A tile that says nothing is better than one that shows yesterday's number as if it were now.

## 4. Try again, but politely

{{code:dockock.weather/Tile.qml|    Timer { interval: 15 * 60 * 1000|    Timer { id: again}}

The first timer refreshes every 15 minutes. The second takes over after a failure, and waits twice as long each time, up to an hour. If a service is down, thousands of docks asking every second won't help it get up.

## 5. Ignore answers that come too late

Someone changes the town while the old request is still under way. Remember what you asked for, and compare:

```qml
const wanted = key;
Api.Dock.fetchJson(url, data => { if (wanted !== key) return; /* … */ });
```

## Send data, or use a key

`fetch` and `fetchJson` only read. For anything else, use `XMLHttpRequest`. The same permission covers it.

```qml
function save(text) {
    const request = new XMLHttpRequest();
    request.open("POST", "https://api.example.com/notes");
    request.setRequestHeader("Authorization", "Bearer " + prefs.token);
    request.setRequestHeader("Content-Type", "application/json");
    request.onreadystatechange = () => {
        if (request.readyState === XMLHttpRequest.DONE) problem = request.status === 200 ? "" : "It wasn't saved";
    };
    request.send(JSON.stringify({ text: text }));
}
```

## Pictures

`Image { source: "https://…" }` works for the sites you listed. Sites often keep pictures on another address, so check where they really come from.

## Choosing a service

- Read its terms. Some don't allow use without a key, or want to be named.
- Prefer one without sign-up. Each step before a widget works loses people.
- Use `https`. Plain `http` is only possible with `network:*`, for things like someone's own home server.
