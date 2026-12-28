# Design guide

The dock is looked at all day. These are the things we look for in review, because they make a widget one that people keep.

## Tiles

- **Say one thing.** A tile is about as big as a thumbnail. One number, one symbol or one gauge.
- **Use `Api.Tile`, or match its outline.** Then your widget lines up with the icons next to it.
- **Scale with `size`.** Check it at the smallest and the largest icon size in Settings.
- **Give it a good `tooltip`.** It's the full sentence behind the number.
- **Be quiet.** Move only when something happened. Never blink for attention: use `badge`.

## Panels

- 200 to 360 pixels wide suits most things.
- Put the main thing at the top left, and the main button where the hand already is.
- Close with `close()` when a choice finishes the job.
- Text is 13 pixels at the smallest for anything that has to be read, and 11 for small print.

## Before there's data

There are always three more pictures to draw: nothing set up yet, still loading, and couldn't load. Say what to do about each. *Choose a town in the widget's settings* is helpful. *Error* isn't.

Never show made-up numbers as if they were real, not even for a moment while loading.

## Words

- Plain and short, the way you'd say it to a friend
- *Start over*, not *Reset counter value*
- A capital at the start only: *Add to list*, not *Add To List*

## Everyone

- Don't rely on colour alone. Red and green look the same to many people.
- Text needs contrast on both themes. `Api.Theme.text` takes care of it.
- Everything in a panel should work from the keyboard too. The ready-made parts do.

## Power

- Stop timers and animations while `active` is `false`.
- Fetch as rarely as the data allows. Weather every 15 minutes is plenty.
- A picture larger than it's shown wastes memory. Set `sourceSize`.
