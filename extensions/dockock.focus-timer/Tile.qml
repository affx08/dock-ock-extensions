import QtQuick
import DockOck.Api as Api

// The tile keeps time. State lives in storage as an end time, so it survives a restart of the dock:
//   { phase: "work" | "rest", end: ms since 1970 when running, left: ms when paused }
Api.Widget {
    id: widget
    property var timer: Api.Storage.get("timer", null)
    property real now: Date.now()
    readonly property bool resting: timer !== null && timer.phase === "rest"
    readonly property bool ticking: timer !== null && timer.end > 0
    readonly property real whole: Math.max(1, resting ? prefs.rest : prefs.work) * 60000
    readonly property real remaining: timer === null ? whole : ticking ? Math.max(0, timer.end - now) : timer.left

    tooltip: (resting ? "Break" : "Focus") + ": " + Math.ceil(remaining / 60000) + " min" + (ticking ? " left" : timer ? " left, paused" : "")
    indicator: ticking
    actions: [{ id: "toggle", text: ticking ? "Pause" : "Start" }, { id: "skip", text: resting ? "Skip the break" : "Go to the break" }, { id: "reset", text: "Reset", enabled: timer !== null }]
    onActionTriggered: id => id === "toggle" ? toggle() : id === "skip" ? next(false) : Api.Storage.remove("timer")
    onMiddleClicked: toggle()

    Connections { target: Api.Storage; function onChanged() { widget.timer = Api.Storage.get("timer", null); widget.now = Date.now() } }
    Timer {
        interval: 1000; repeat: true; running: widget.ticking; triggeredOnStart: true
        onTriggered: { widget.now = Date.now(); if (widget.timer.end <= widget.now) widget.next(true) }
    }

    function toggle() {
        const phase = resting ? "rest" : "work";
        Api.Storage.set("timer", ticking ? { phase: phase, end: 0, left: remaining } : { phase: phase, end: Date.now() + remaining, left: 0 });
    }
    function next(finished) {
        const wasWork = !resting, minutes = Math.max(1, wasWork ? prefs.rest : prefs.work);
        if (finished && prefs.notify) Api.Dock.notify(wasWork ? "Time for a break" : "Back to it", minutes + (wasWork ? " minutes off" : " minutes of focus"));
        if (finished && wasWork) countBlock();
        // A break starts by itself; work waits for you.
        Api.Storage.set("timer", wasWork ? { phase: "rest", end: Date.now() + minutes * 60000, left: 0 } : { phase: "work", end: 0, left: minutes * 60000 });
    }
    function countBlock() {
        const today = new Date().toDateString(), done = Api.Storage.get("done", { day: today, count: 0 });
        Api.Storage.set("done", { day: today, count: done.day === today ? done.count + 1 : 1 });
    }

    Api.Tile {
        anchors.fill: parent
        Api.Ring {
            anchors.fill: parent
            anchors.margins: widget.size * 0.1
            value: widget.remaining / widget.whole
            color: widget.resting ? Api.Theme.green : Api.Theme.red
        }
        Api.Label {
            anchors.centerIn: parent
            text: Math.ceil(widget.remaining / 60000)
            font.pixelSize: widget.size * 0.3
            font.weight: Font.DemiBold
            opacity: widget.ticking ? 1 : 0.6
        }
    }
}
