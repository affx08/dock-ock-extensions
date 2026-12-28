import QtQuick
import DockOck.Api as Api
import "weather.js" as Weather

// The tile does the fetching and keeps the answer in storage, where the panel reads it.
Api.Widget {
    id: widget
    property var report: Api.Storage.get("report", null)
    property string problem: ""
    readonly property bool mine: report !== null && report.key === key
    readonly property string key: prefs.place.trim() + "|" + prefs.unit

    tooltip: !prefs.place.trim() ? "Choose a town in the widget's settings"
           : mine ? report.name + ": " + Weather.degrees(report.now.temperature_2m) + ", " + Weather.words(report.now.weather_code).toLowerCase()
           : problem || "Getting the weather…"
    actions: [{ id: "refresh", text: "Refresh" }]
    onActionTriggered: load()
    onKeyChanged: load()
    Component.onCompleted: load()

    Timer { interval: 15 * 60 * 1000; running: !again.running; repeat: true; onTriggered: widget.load() }
    Timer { id: again; interval: 60 * 1000; onTriggered: { interval = Math.min(interval * 2, 60 * 60 * 1000); widget.load() } }   // waits longer each time

    function fail(why) {
        console.log("weather: " + why);
        problem = "Can't get the weather right now. It tries again on its own.";
        Api.Storage.set("problem", problem);
        again.restart();
    }
    function load() {
        const place = prefs.place.trim(), wanted = key;
        if (!place) return;
        Api.Dock.fetchJson(Weather.placeUrl(place), found => {
            if (wanted !== key) return;
            const at = found.results && found.results[0];
            if (!at) { problem = "There is no place called " + place; Api.Storage.set("problem", problem); return }
            Api.Dock.fetchJson(Weather.forecastUrl(at, prefs.unit), data => {
                if (wanted !== key) return;
                problem = "";
                again.stop(); again.interval = 60 * 1000;
                Api.Storage.remove("problem");
                report = { key: wanted, name: at.name, country: at.country || "", now: data.current, daily: data.daily, at: Date.now() };
                Api.Storage.set("report", report);
            }, fail);
        }, fail);
    }

    Api.Tile {
        anchors.fill: parent
        color: widget.mine && !widget.report.now.is_day ? "#22315C" : "#4FA3E8"
        color2: widget.mine && !widget.report.now.is_day ? "#131C38" : "#2C6FC0"
        Api.Icon {
            anchors { horizontalCenter: parent.horizontalCenter; top: parent.top; topMargin: widget.size * 0.07 }
            width: widget.size * 0.42; height: width
            name: widget.mine ? Weather.icon(widget.report.now.weather_code, widget.report.now.is_day) : "mark-location-symbolic"
            tint: widget.mine ? "transparent" : "white"
        }
        Text {
            anchors { horizontalCenter: parent.horizontalCenter; bottom: parent.bottom; bottomMargin: widget.size * 0.07 }
            text: widget.mine ? Weather.degrees(widget.report.now.temperature_2m) : "–"
            color: "white"
            font.pixelSize: widget.size * 0.25
            font.weight: Font.DemiBold
        }
    }
}
