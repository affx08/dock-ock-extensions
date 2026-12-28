# Get it ready

An hour spent here saves a round of review.

## Name and description

- **Name:** what it is, in one to three words. *Water count*, not *Awesome Hydration Tracker Pro*.
- **Description:** what it does, in one sentence without a full stop. *Counts the glasses of water you drink.*
- Don't start with *A widget that*. People know.
- Use the name of a service only to say what it works with: *Works with Nextcloud*, not *Nextcloud*.

## Icon

Draw your own, at 256 by 256 pixels. The [template](resources.md) shows the margins that make it line up with the others. It's shown as small as 32 pixels, so one shape is better than three.

## Screenshots

Show the real thing in a real dock. `dock-ock ext shot` draws your tile and panel, and a picture of your screen works too.

- The first picture is the one in the list. Put the dock near the bottom, and the panel open if you have one.
- About 1000 by 600 pixels is plenty.
- Use example content that's plainly yours. No names, messages or addresses of real people.
- Don't add text, frames or arrows.

## Try the hard cases

- [ ] The light theme and the dark one
- [ ] The dock at the bottom and on a side
- [ ] The smallest icon size and the largest
- [ ] Added to the dock twice
- [ ] Before anything is set up
- [ ] With the internet off, and back on again
- [ ] After the dock restarts
- [ ] With long text: a long title, a long town, another language

## Tidy the folder

- Remove what you don't use, `console.log` included
- Leave out permissions you ended up not needing
- Name things so a stranger can follow. We read your code, and so do people who want to learn from it
- Set `license`, and credit what you didn't make

Then run the check one last time, and go to [Publishing](publish.md).

```sh
dock-ock ext check
```
