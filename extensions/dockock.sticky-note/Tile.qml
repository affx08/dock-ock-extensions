import QtQuick
import DockOck.Api as Api

Api.Widget {
    id: widget
    property string note: Api.Storage.get("note", "")
    Connections { target: Api.Storage; function onChanged() { widget.note = Api.Storage.get("note", "") } }
    tooltip: note.trim().split("\n")[0].slice(0, 60) || "Empty note"

    Api.Tile {
        anchors.fill: parent
        color: widget.prefs.paper
        color2: Qt.darker(widget.prefs.paper, 1.08)
        borderColor: Qt.darker(widget.prefs.paper, 1.25)
        Text {
            visible: widget.note.trim().length > 0
            anchors { fill: parent; margins: widget.size * 0.09 }
            text: widget.note.trim()
            textFormat: Text.PlainText
            color: "#3A3320"
            wrapMode: Text.Wrap
            elide: Text.ElideRight
            clip: true
            font.pixelSize: widget.size * 0.13
        }
        Column {   // ruled lines while there is nothing on it
            visible: widget.note.trim().length === 0
            anchors.centerIn: parent
            spacing: widget.size * 0.1
            Repeater {
                model: [0.52, 0.52, 0.3]
                Rectangle { required property real modelData; width: widget.size * modelData; height: Math.max(1, widget.size * 0.03); radius: height / 2; color: "#3A3320"; opacity: 0.3 }
            }
        }
    }
}
