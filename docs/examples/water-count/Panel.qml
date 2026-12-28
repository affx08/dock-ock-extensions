import QtQuick
import DockOck.Api as Api

// What rises from the dock. Its implicit size is the panel's size.
Api.Panel {
    id: panel
    implicitWidth: 240
    implicitHeight: column.implicitHeight
    property int count: Api.Storage.get("count", 0)

    Connections {
        target: Api.Storage
        function onChanged() { panel.count = Api.Storage.get("count", 0) }
    }

    Column {
        id: column
        width: parent.width
        spacing: 12
        Api.Label { text: panel.count >= panel.prefs.goal ? "Well done!" : "Glasses today"; soft: true }
        Api.Label { text: panel.count; font.pixelSize: 40; font.weight: Font.DemiBold }
        Row {
            spacing: 8
            Api.PushButton { text: "Drink " + panel.prefs.step; primary: true; onClicked: Api.Storage.set("count", panel.count + panel.prefs.step) }
            Api.PushButton { text: "Start over"; onClicked: Api.Storage.set("count", 0) }
        }
    }
}
