import QtQuick
import DockOck.Api as Api

Api.Panel {
    id: panel
    glass: false
    takesKeyboard: true
    implicitWidth: 300
    implicitHeight: 300

    Rectangle {
        anchors.fill: parent
        radius: 18
        color: panel.prefs.paper
        border.color: Qt.darker(panel.prefs.paper, 1.2)
        Flickable {
            id: scroll
            anchors { fill: parent; margins: 18 }
            contentHeight: edit.implicitHeight
            clip: true
            boundsBehavior: Flickable.StopAtBounds
            TextEdit {
                id: edit
                width: scroll.width
                height: Math.max(implicitHeight, scroll.height)
                focus: true
                wrapMode: TextEdit.Wrap
                textFormat: TextEdit.PlainText
                selectByMouse: true
                color: "#3A3320"
                selectionColor: "#3A3320"
                selectedTextColor: panel.prefs.paper
                font.pixelSize: 15
                Component.onCompleted: { text = Api.Storage.get("note", ""); cursorPosition = length; forceActiveFocus(); loaded = true }
                property bool loaded: false
                onTextChanged: if (loaded) Api.Storage.set("note", text.slice(0, 100000))
                onCursorRectangleChanged: {
                    if (cursorRectangle.y < scroll.contentY) scroll.contentY = cursorRectangle.y;
                    else if (cursorRectangle.y + cursorRectangle.height > scroll.contentY + scroll.height) scroll.contentY = cursorRectangle.y + cursorRectangle.height - scroll.height;
                }
                Text { visible: !edit.text; text: "Write something…"; color: "#3A3320"; opacity: 0.45; font: edit.font }
            }
        }
    }
}
