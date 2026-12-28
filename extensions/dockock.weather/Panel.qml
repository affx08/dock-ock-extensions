import QtQuick
import DockOck.Api as Api
import "weather.js" as Weather

Api.Panel {
    id: panel
    implicitWidth: 320
    implicitHeight: content.implicitHeight
    property var report: Api.Storage.get("report", null)
    property string problem: Api.Storage.get("problem", "")
    readonly property bool mine: report !== null && report.key === prefs.place.trim() + "|" + prefs.unit
    Connections {
        target: Api.Storage
        function onChanged() { panel.report = Api.Storage.get("report", null); panel.problem = Api.Storage.get("problem", "") }
    }

    Column {
        id: content
        width: parent.width
        spacing: 14
        Api.Label {
            visible: !panel.mine
            width: parent.width
            wrapMode: Text.Wrap
            text: !panel.prefs.place.trim() ? "Right-click the widget and open its settings to choose your town." : panel.problem || "Getting the weather…"
        }
        Item {
            visible: panel.mine
            width: parent.width; height: 64
            Api.Icon { id: big; width: 60; height: 60; name: panel.mine ? Weather.icon(panel.report.now.weather_code, panel.report.now.is_day) : "" }
            Column {
                anchors { left: big.right; leftMargin: 12; verticalCenter: parent.verticalCenter; right: temperature.left }
                Api.Label { width: parent.width; text: panel.mine ? panel.report.name : ""; font.pixelSize: 17; font.weight: Font.DemiBold }
                Api.Label { width: parent.width; soft: true; text: panel.mine ? Weather.words(panel.report.now.weather_code) + ", feels like " + Weather.degrees(panel.report.now.apparent_temperature) : "" }
            }
            Api.Label { id: temperature; anchors { right: parent.right; verticalCenter: parent.verticalCenter } text: panel.mine ? Weather.degrees(panel.report.now.temperature_2m) : ""; font.pixelSize: 36; font.weight: Font.Light }
        }
        Rectangle { visible: panel.mine; width: parent.width; height: 1; color: Api.Theme.line }
        Repeater {
            model: panel.mine ? panel.report.daily.time.slice(1) : []
            Item {
                id: day
                required property int index
                required property string modelData
                readonly property int n: index + 1
                width: content.width; height: 24
                Api.Label { anchors.verticalCenter: parent.verticalCenter; text: new Date(day.modelData + "T12:00:00").toLocaleDateString(Qt.locale(), "dddd") }
                Api.Icon { x: 150; anchors.verticalCenter: parent.verticalCenter; name: Weather.icon(panel.report.daily.weather_code[day.n], 1) }
                Api.Label {
                    anchors { right: parent.right; verticalCenter: parent.verticalCenter }
                    text: Weather.degrees(panel.report.daily.temperature_2m_min[day.n]) + "   " + Weather.degrees(panel.report.daily.temperature_2m_max[day.n])
                }
            }
        }
        Api.Label {
            visible: panel.mine
            soft: true; font.pixelSize: 11
            text: panel.mine ? (panel.problem ? "Couldn't refresh. " : "") + "Weather data by Open-Meteo.com, " + new Date(panel.report.at).toLocaleTimeString(Qt.locale(), Locale.ShortFormat) : ""
            MouseArea { anchors.fill: parent; cursorShape: Qt.PointingHandCursor; onClicked: Api.Dock.openLink("https://open-meteo.com/") }
        }
    }
}
