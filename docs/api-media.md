# Api.Media

Whichever player the dock is following: a music app, a browser tab, a video. Needs the `media` permission.

| Property | Type | What it tells you |
| --- | --- | --- |
| `available` | bool | There is a player |
| `playing` | bool | It's playing |
| `title`, `artist`, `album` | text | What it says about itself. Any of them can be empty |
| `player` | text | The name of the player |
| `artwork` | address | The cover, for an `Image` |
| `position`, `length` | number | In milliseconds |
| `canNext`, `canPrevious` | bool | Whether it can skip |

| Function | What it does |
| --- | --- |
| `playPause()` | Plays or pauses |
| `next()`, `previous()` | Skips |

```qml
Api.Label { text: Api.Media.available ? Api.Media.title : "Nothing playing" }
Image { source: Api.Media.artwork; fillMode: Image.PreserveAspectCrop }
```

## What players leave out

Not every player tells you everything. Browsers often have no album, radio has no length, and some never send artwork. Try your widget with a browser and with a music player, and draw something for each gap.

When the player closes, `available` turns `false` and the texts turn empty.
