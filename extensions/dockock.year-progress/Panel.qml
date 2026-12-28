import QtQuick
import DockOck.Api as Api
import "time.js" as Time

Api.Panel {
    id: panel
    implicitWidth: 260
    implicitHeight: content.implicitHeight
    property date now: new Date()
    readonly property var parts: Time.parts(now)
    Timer { interval: 10000; running: true; repeat: true; onTriggered: panel.now = new Date() }

    Column {
        id: content
        width: parent.width
        spacing: 14
        Repeater {
            model: [
                { name: panel.now.toLocaleDateString(Qt.locale(), "dddd"), value: panel.parts.day, color: Api.Theme.green },
                { name: panel.now.toLocaleDateString(Qt.locale(), "MMMM"), value: panel.parts.month, color: Api.Theme.blue },
                { name: String(panel.now.getFullYear()), value: panel.parts.year, color: Api.Theme.orange }
            ]
            Item {
                id: row
                required property var modelData
                width: content.width; height: 34
                Api.Label { text: row.modelData.name; font.weight: Font.Medium }
                Api.Label { anchors.right: parent.right; soft: true; text: Time.percent(row.modelData.value) }
                Rectangle {
                    anchors.bottom: parent.bottom
                    width: parent.width; height: 8; radius: 4; color: Api.Theme.fillStrong
                    Rectangle { width: parent.width * row.modelData.value; height: parent.height; radius: 4; color: row.modelData.color }
                }
            }
        }
        Api.Label { soft: true; font.pixelSize: 12; text: panel.parts.daysLeft === 0 ? "The last day of the year" : panel.parts.daysLeft === 1 ? "1 day left this year" : panel.parts.daysLeft + " days left this year" }
    }
}
