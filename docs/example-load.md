# Example: Load graph

*A wide tile that draws a line from live values.*

![The load graph in a dock](shot:dockock.load-graph)

It has no panel. It shows a `span` above 1, the `system` permission, and drawing with shapes. [All its code is here]({{repo}}/tree/main/extensions/dockock.load-graph).

## Collecting a minute

{{code:dockock.load-graph/Tile.qml|    readonly property int samples|    property var memory}}

{{code:dockock.load-graph/Tile.qml|    Timer {|    }}}

`Api.System` updates every couple of seconds, so asking more often would only draw the same line again. `slice(-widget.samples)` drops what's older than a minute.

The lists are replaced, not changed in place. QML notices a new list. It doesn't notice something added to an old one.

## From values to points

{{code:dockock.load-graph/Tile.qml|            // Newest on the right|            }}}

The newest value is on the right, and a graph that isn't full yet grows in from there. Values are kept between 0 and 1 before they're drawn, so nothing can stick out of the tile.

## Three shapes

{{code:dockock.load-graph/Tile.qml|            Shape {|            }}}

The first fills the area underneath, the second draws the line, the third is the memory line, which people can turn off.
