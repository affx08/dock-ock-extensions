import QtQuick
import DockOck.Api as Api

// On a side dock a widget is one slot wide, so only the artwork shows there.
Api.Widget {
    id: widget
    readonly property bool roomy: width > height * 1.5
    readonly property real face: size * 0.86
    tooltip: Api.Media.available ? Api.Media.title + (Api.Media.artist ? ", " + Api.Media.artist : "") : "Nothing playing"
    indicator: Api.Media.playing
    onMiddleClicked: Api.Media.playPause()
    onScrolled: step => step > 0 ? Api.Media.next() : Api.Media.previous()
    actions: [{ id: "previous", text: "Previous", enabled: Api.Media.canPrevious }, { id: "next", text: "Next", enabled: Api.Media.canNext }]
    onActionTriggered: id => id === "next" ? Api.Media.next() : Api.Media.previous()
    // The right-hand end is split between play and next; anywhere else plays or pauses.
    onClicked: x => roomy && x > width - face * 0.52 && Api.Media.canNext ? Api.Media.next() : Api.Media.playPause()

    Api.Tile {
        id: tile
        anchors.fill: parent
        Rectangle {
            id: cover
            x: widget.size * 0.07; y: x
            width: parent.height - 2 * x; height: width
            radius: widget.size * 0.13
            color: Api.Theme.fillStrong
            clip: true
            Api.Icon { anchors.centerIn: parent; visible: art.status !== Image.Ready; width: parent.width * 0.5; height: width; name: "audio-x-generic" }
            Image { id: art; anchors.fill: parent; source: Api.Media.artwork; fillMode: Image.PreserveAspectCrop; mipmap: true }
        }
        Column {
            visible: widget.roomy
            anchors { left: cover.right; leftMargin: widget.size * 0.1; right: buttons.visible ? buttons.left : parent.right; rightMargin: widget.size * 0.08; verticalCenter: parent.verticalCenter }
            Api.Label { width: parent.width; text: Api.Media.available ? Api.Media.title : "Nothing playing"; font.pixelSize: widget.size * 0.17; font.weight: Font.DemiBold }
            Api.Label { width: parent.width; visible: text.length > 0; text: Api.Media.artist; soft: true; font.pixelSize: widget.size * 0.14 }
        }
        Row {
            id: buttons
            visible: widget.roomy && Api.Media.available
            anchors { right: parent.right; rightMargin: widget.size * 0.08; verticalCenter: parent.verticalCenter }
            spacing: widget.size * 0.1
            Api.Icon { width: widget.size * 0.26; height: width; tint: Api.Theme.text; name: Api.Media.playing ? "media-playback-pause-symbolic" : "media-playback-start-symbolic" }
            Api.Icon { width: widget.size * 0.26; height: width; tint: Api.Theme.text; opacity: Api.Media.canNext ? 1 : 0.3; name: "media-skip-forward-symbolic" }
        }
    }
}
