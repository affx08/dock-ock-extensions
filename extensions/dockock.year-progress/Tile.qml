import QtQuick
import DockOck.Api as Api
import "time.js" as Time

Api.Widget {
    id: widget
    property date now: new Date()
    readonly property var parts: Time.parts(now)
    tooltip: Time.percent(parts.year) + " of " + now.getFullYear()
    Timer { interval: 60000; running: true; repeat: true; onTriggered: widget.now = new Date() }
    onActiveChanged: if (active) now = new Date()

    Api.Tile {
        anchors.fill: parent
        Api.Ring { anchors { fill: parent; margins: widget.size * 0.09 } lineWidth: widget.size * 0.075; value: widget.parts.year; color: Api.Theme.orange }
        Api.Ring { anchors { fill: parent; margins: widget.size * 0.19 } lineWidth: widget.size * 0.075; value: widget.parts.month; color: Api.Theme.blue }
        Api.Ring { anchors { fill: parent; margins: widget.size * 0.29 } lineWidth: widget.size * 0.075; value: widget.parts.day; color: Api.Theme.green }
    }
}
