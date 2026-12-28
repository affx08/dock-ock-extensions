import QtQuick
import DockOck.Api as Api

// What sits in the dock. `size` is the length of the tile's shorter side: size everything from it,
// because people choose their own icon size.
Api.Widget {
    id: widget
    property int count: Api.Storage.get("count", 0)

    tooltip: count + " of " + prefs.goal + " glasses"
    opensPanel: false
    actions: [{ id: "panel", text: "Open panel" }, { id: "reset", text: "Start over" }]

    onClicked: Api.Storage.set("count", count + prefs.step)
    onActionTriggered: id => id === "reset" ? Api.Storage.set("count", 0) : openPanel()

    // Storage is shared by the tile and the panel, so both stay up to date.
    Connections {
        target: Api.Storage
        function onChanged() { widget.count = Api.Storage.get("count", 0) }
    }

    Api.Tile {
        anchors.fill: parent
        Api.Ring {
            anchors.fill: parent
            anchors.margins: widget.size * 0.1
            value: widget.count / Math.max(1, widget.prefs.goal)
            color: Api.Theme.blue
        }
        Api.Label {
            anchors.centerIn: parent
            text: widget.count
            font.pixelSize: widget.size * 0.4
            font.weight: Font.DemiBold
            color: widget.hovered ? Api.Theme.accent : Api.Theme.text
        }
    }
}
