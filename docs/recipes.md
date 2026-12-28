# Recipes

## Refresh something regularly

```qml
Timer {
    interval: 15 * 60 * 1000
    running: true; repeat: true; triggeredOnStart: true
    onTriggered: widget.load()
}
```

## Fetch data, and survive being offline

Keep the last answer, and say when it's from. Needs `network:api.example.com`.

```qml
property var report: Api.Storage.get("report", null)
property string problem: ""

function load() {
    Api.Dock.fetchJson("https://api.example.com/now", data => {
        problem = "";
        report = { data: data, at: Date.now() };
        Api.Storage.set("report", report);
    }, why => problem = why);
}
```

## Send data

```qml
function save(text) {
    const request = new XMLHttpRequest();
    request.open("POST", "https://api.example.com/notes");
    request.setRequestHeader("Authorization", "Bearer " + prefs.token);
    request.setRequestHeader("Content-Type", "application/json");
    request.onreadystatechange = () => {
        if (request.readyState === XMLHttpRequest.DONE) problem = request.status === 200 ? "" : "It wasn't saved";
    };
    request.send(JSON.stringify({ text: text }));
}
```

Ask for `token` with a preference of type `password`. Never put your own key in the code: everyone can read it.

## A timer that survives a restart

Store when it ends, not how much is left.

```qml
function start(minutes) { Api.Storage.set("end", Date.now() + minutes * 60000) }
readonly property real left: Math.max(0, end - now)
```

## A text box in a panel

```qml
Api.Panel {
    takesKeyboard: true
    implicitWidth: 240; implicitHeight: 32
    Api.InputField {
        width: parent.width
        placeholder: "Add a task"
        Component.onCompleted: focusInput()
        onAccepted: { /* … */ text = "" }
    }
}
```

## A tile that changes with the edge

```qml
Row { visible: !widget.vertical /* the wide layout */ }
Column { visible: widget.vertical /* the narrow one */ }
```

## A click that does something instead of opening the panel

```qml
opensPanel: false
onClicked: toggle()
actions: [{ id: "more", text: "Show more" }]
onActionTriggered: id => openPanel()
```

## Your own font

```qml
FontLoader { id: digits; source: "fonts/Digits.ttf" }
Text { font.family: digits.name }
```

Check that the font's license lets you share it.

## An effect

```qml
import QtQuick.Effects

MultiEffect { source: picture; anchors.fill: picture; blurEnabled: true; blur: 0.4 }
```

## Learn from ours

The widgets we made are in the same place as everyone's, with their code: open any of them in the [extensions folder]({{repo}}/tree/main/extensions). Weather shows fetching and storage, Focus timer shows a tile and a panel working together, and Aurora shows a moving shader.
