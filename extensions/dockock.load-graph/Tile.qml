import QtQuick
import QtQuick.Shapes
import DockOck.Api as Api

Api.Widget {
    id: widget
    readonly property int samples: 30          // two seconds apart: one minute
    property var cpu: []
    property var memory: []
    tooltip: "Processor " + Math.round(Api.System.cpu * 100) + "%, memory " + Math.round(Api.System.memory * 100) + "%"

    Timer {
        interval: 2000; repeat: true; running: true; triggeredOnStart: true
        onTriggered: {
            widget.cpu = widget.cpu.concat([Api.System.cpu]).slice(-widget.samples);
            widget.memory = widget.memory.concat([Api.System.memory]).slice(-widget.samples);
        }
    }

    Api.Tile {
        anchors.fill: parent
        Item {
            id: plot
            anchors { fill: parent; margins: widget.size * 0.1 }
            clip: true

            // Newest on the right; `closed` adds the corners that fill the area underneath.
            function points(values, closed) {
                const step = width / (widget.samples - 1), out = values.map((v, i) => Qt.point(width - (values.length - 1 - i) * step, height - Math.max(0, Math.min(1, v)) * (height - 3) - 1));
                return closed && out.length ? out.concat([Qt.point(width, height), Qt.point(out[0].x, height), out[0]]) : out;
            }
            Shape {
                anchors.fill: parent
                visible: widget.cpu.length > 1
                preferredRendererType: Shape.CurveRenderer
                ShapePath {
                    strokeColor: "transparent"
                    fillColor: Qt.alpha(Api.Theme.accent, 0.28)
                    PathPolyline { path: plot.points(widget.cpu, true) }
                }
                ShapePath {
                    strokeColor: Api.Theme.accent; strokeWidth: widget.size * 0.028; fillColor: "transparent"; joinStyle: ShapePath.RoundJoin
                    PathPolyline { path: plot.points(widget.cpu, false) }
                }
                ShapePath {
                    strokeColor: widget.prefs.memory ? Api.Theme.purple : "transparent"; strokeWidth: widget.size * 0.028; fillColor: "transparent"
                    PathPolyline { path: plot.points(widget.memory, false) }
                }
            }
            Api.Label {
                text: Math.round(Api.System.cpu * 100) + "%"
                font.pixelSize: widget.size * 0.2
                font.weight: Font.DemiBold
            }
        }
    }
}
