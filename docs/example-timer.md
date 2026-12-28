# Example: Focus timer

*A tile that keeps time, and a panel that controls it.*

![The Focus timer in a dock, with its panel open](shot:dockock.focus-timer)

It shows how to share one state between a tile and a panel, how to survive a restart, and how to send a notification. [All its code is here]({{repo}}/tree/main/extensions/dockock.focus-timer).

## One value describes everything

{{code:dockock.focus-timer/Tile.qml|// The tile keeps time|//   {}}

While the timer runs, it stores when it will end. While it's paused, it stores how much is left. Nothing has to be saved each second, and after a restart the end time is still right.

Everything else follows from that value and the clock:

{{code:dockock.focus-timer/Tile.qml|    property var timer|    readonly property real remaining}}

## The clock only ticks when it has to

{{code:dockock.focus-timer/Tile.qml|    Timer {|    }}}

`ticking` is `false` while the timer is paused, so a paused timer does nothing at all.

## Starting and pausing

{{code:dockock.focus-timer/Tile.qml|    function toggle|    }}}

It writes to storage and does nothing else. The tile listens for the change, and so does the panel if it's open. The panel's button writes the same value, and neither has to know about the other.

## What the tile offers

{{code:dockock.focus-timer/Tile.qml|    tooltip: (resting|    onMiddleClicked}}

The tooltip is the full sentence behind the number, `indicator` marks it as running, the right-click menu has the rarer actions, and a click with the wheel starts and pauses without opening the panel.

## Drawing it

{{code:dockock.focus-timer/Tile.qml|    Api.Tile {|    }}}

All sizes are a share of `widget.size`. The number fades a little when the timer stands still.

## Try next

Add a preference that turns the tile grey while a break is on. Then compare your version with `dock-ock ext shot --light`.
