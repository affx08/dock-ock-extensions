# Example: Weather

*Data from the internet, kept for when there is none.*

![Weather in a dock, with its panel open](shot:dockock.weather)

It shows permissions, preferences, fetching, failing gracefully, and icons from the person's theme. [All its code is here]({{repo}}/tree/main/extensions/dockock.weather).

## What it asks for

{{code:dockock.weather/extension.json|  "permissions"|  ],}}

One site finds the town, the other has its forecast. `links` is for the line at the bottom of the panel that opens Open-Meteo's page.

## Four things to say

The tooltip shows how many situations a small widget really has: nothing chosen yet, an answer, a problem, and still waiting.

{{code:dockock.weather/Tile.qml|    tooltip:|           : problem}}

## An answer belongs to a question

{{code:dockock.weather/Tile.qml|    readonly property bool mine|    readonly property string key}}

`key` is what was asked: the town and the unit. The report remembers which key it belongs to. When someone picks another town, `mine` turns `false` at once, and the old town's weather is never shown under the new name.

## Getting it

{{code:dockock.weather/Tile.qml|    function load|    }}}

Two requests, one after the other. Each checks that its question is still the current one. A town that doesn't exist gets its own message, because trying again won't help.

## Failing

{{code:dockock.weather/Tile.qml|    Timer { interval: 15 * 60 * 1000|    }}}

After a failure it tries again in a minute, then two, then four, up to an hour. The last report stays where it is, and the panel says when it's from.

## Plain functions apart

The weather codes, addresses and formatting are in `weather.js`. They don't know about QML, which makes them easy to read and to test.

{{code:dockock.weather/weather.js|.pragma library|function words}}
