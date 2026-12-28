import QtQuick
import DockOck.Api as Api

// Shows and changes the same stored timer as the tile, which does the counting.
Api.Panel {
    id: panel
    implicitWidth: 220
    implicitHeight: content.implicitHeight
    property var timer: Api.Storage.get("timer", null)
    property var done: Api.Storage.get("done", null)
    property real now: Date.now()
    readonly property bool resting: timer !== null && timer.phase === "rest"
    readonly property bool ticking: timer !== null && timer.end > 0
    readonly property real whole: Math.max(1, resting ? prefs.rest : prefs.work) * 60000
    readonly property real remaining: timer === null ? whole : ticking ? Math.max(0, timer.end - now) : timer.left
    readonly property int blocks: done !== null && done.day === new Date(now).toDateString() ? done.count : 0
    Connections { target: Api.Storage; function onChanged() { panel.timer = Api.Storage.get("timer", null); panel.done = Api.Storage.get("done", null); panel.now = Date.now() } }
    Timer { interval: 250; repeat: true; running: panel.ticking; onTriggered: panel.now = Date.now() }

    function clock(ms) { const s = Math.ceil(ms / 1000); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0") }

    Column {
        id: content
        width: parent.width
        spacing: 14
        Api.Ring {
            anchors.horizontalCenter: parent.horizontalCenter
            width: 150; height: 150; lineWidth: 9
            value: panel.remaining / panel.whole
            color: panel.resting ? Api.Theme.green : Api.Theme.red
            Column {
                anchors.centerIn: parent
                Api.Label { anchors.horizontalCenter: parent.horizontalCenter; text: panel.clock(panel.remaining); font.pixelSize: 32; font.weight: Font.DemiBold }
                Api.Label { anchors.horizontalCenter: parent.horizontalCenter; soft: true; text: panel.resting ? "Break" : "Focus" }
            }
        }
        Row {
            anchors.horizontalCenter: parent.horizontalCenter
            spacing: 8
            Api.PushButton {
                primary: true
                text: panel.ticking ? "Pause" : "Start"
                onClicked: {
                    const phase = panel.resting ? "rest" : "work";
                    Api.Storage.set("timer", panel.ticking ? { phase: phase, end: 0, left: panel.remaining } : { phase: phase, end: Date.now() + panel.remaining, left: 0 });
                }
            }
            Api.PushButton { text: "Reset"; enabled: panel.timer !== null; onClicked: Api.Storage.remove("timer") }
        }
        Api.Label {
            width: parent.width; horizontalAlignment: Text.AlignHCenter; soft: true; font.pixelSize: 12
            text: panel.blocks === 0 ? "No blocks finished today" : panel.blocks === 1 ? "1 block finished today" : panel.blocks + " blocks finished today"
        }
    }
}
