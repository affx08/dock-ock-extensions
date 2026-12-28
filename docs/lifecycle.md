# When your code runs

A widget isn't always running, and its panel even less so. Knowing when they come and go explains most surprises, such as a value that's gone after you closed the panel.

## One process, shared

Each extension runs as a small program of its own, a *process*. All its tiles and panels live in it, also when someone adds the same widget twice. They share one [storage](api-storage.md), but each copy has its own preferences and its own properties.

The process ends about ten seconds after the last of its tiles has left the dock. If it never had one, it never starts: installing an extension runs none of its code.

## The tile

A tile is created when the dock starts, or when someone adds the widget. It stays until the widget is removed or the dock closes. That makes it the right place for timers, for fetching, and for anything that has to go on while the panel is closed.

`Component.onCompleted` runs once, when the tile is ready. Your preferences and storage are already there by then.

## The panel

A panel is created each time it opens and removed when it closes. Anything in its properties is gone after that. Two rules follow from this:

- Keep what must last in [storage](api-storage.md), not in the panel.
- Let the tile do the work and the panel show it. Both listen to storage, so they always agree.

{{code:dockock.sticky-note/Tile.qml|property string note|    Connections}}

## When nobody is looking

`active` turns `false` while the dock can't be seen. Nothing is drawn then, but timers keep running, so stop the ones that only matter to the eye. In this example, `now` is a property of your widget, as in [QML from zero](qml.md):

```qml
Timer { running: widget.active; interval: 1000; repeat: true; onTriggered: widget.now = new Date() }
```

A countdown or a scheduled fetch can go on. It costs next to nothing.

## Restarts

Your process can end at any moment: the computer shuts down, the dock restarts, or your code runs into an error. There's no warning and no last word, so save when something changes, not when you're done. The dock writes storage to disk for you.

For anything with time in it, store the moment it ends instead of how much is left. The [Focus timer](example-timer.md) does this, and survives a restart without losing a second.

## If it crashes

The dock restarts it after half a second, then after longer waits. After three failed restarts within a minute of each other it stays off, and its tile says why. A process that doesn't answer for about ten seconds counts as crashed, so never write a loop that waits.

## While you develop

`dock-ock ext dev` reloads everything when you save a file. Properties start fresh. Storage is kept.
