# Api.System

How busy the computer is. Needs the `system` permission. Updates every couple of seconds.

| Property | Type | What it tells you |
| --- | --- | --- |
| `cpu` | number | Processor load, 0 to 1 |
| `memory` | number | Memory in use, 0 to 1 |
| `hasBattery` | bool | There is a battery |
| `battery` | whole number | Its charge in percent |
| `charging` | bool | It's plugged in and charging |

```qml
Api.Ring {
    visible: Api.System.hasBattery
    value: Api.System.battery / 100
    color: Api.System.battery < 20 && !Api.System.charging ? Api.Theme.red : Api.Theme.green
}
```

Note that `cpu` runs from 0 to 1 and `battery` from 0 to 100.

A desktop computer has no battery. Check `hasBattery`, and show something sensible when it's `false`.

[Load graph](example-load.md) draws a minute of these values.
