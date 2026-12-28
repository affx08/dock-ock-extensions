# Keep it light

The dock runs from login to shutdown, often on a battery. Your widget does too.

## What costs power

Drawing. Every time something in your tile changes, it's drawn again and handed to the dock. A tile that changes once a minute costs nothing you could measure. One that changes 60 times a second keeps the computer awake.

| Habit | Better |
| --- | --- |
| A timer every 100 ms to show minutes | One every second, or every minute |
| An animation that never ends | One that runs when something happened |
| Updating while the dock is hidden | `running: widget.active` |
| Counting down a number in small steps | Store the end time and work out the rest |
| Fetching every minute | Every 15 minutes, or when the panel opens |

## Memory

Each extension has its own process with a limit of 1 GB. Reach it and the process ends. Pictures are what fills it: a photo of 4000 by 3000 pixels takes 48 MB once it's opened, whatever the file size. `sourceSize` prevents that:

```qml
Image { source: cover; sourceSize: Qt.size(width * 2, height * 2); asynchronous: true }
```

Keep lists short as well. A graph of the last minute needs 30 values, so drop the 31st:

{{code:dockock.load-graph/Tile.qml|widget.cpu = widget.cpu|widget.cpu = widget.cpu}}

## Never wait

Your code shares one thread with your drawing. While a long loop runs, the tile stands still, and after about ten seconds the dock takes it for crashed. Fetch with a callback, and split heavy work over a timer or a `WorkerScript`.

## Storage

Save when something changed, not on every tick. Saving the same value again is harmless, but it's still work.

## Look for yourself

Run `dock-ock ext dev`, then find `dock-ock-widget-host` in Plasma's System Monitor. When your widget has nothing to do, its processor use should be 0%.
