# Get it ready

What to do between *it works* and *other people can use it*. Take your time here, because it's what we look at in [review](review.md).

## Name and description

- **Name:** what it is, in one to three words. *Water count*, not *Awesome Hydration Tracker Pro*.
- **Description:** what it does, in one sentence without a full stop. *Counts the glasses of water you drink.*
- Don't start with *A widget that*. People know.
- Use the name of a service only to say what it works with: *Works with Nextcloud*, not *Nextcloud*.

## Icon

Draw your own, at 256 by 256 pixels. The [template](resources.md) shows the margins that make it line up with the others. It's shown as small as 32 pixels, so one shape is better than three.

## Screenshots

Show the real thing in a real dock.

1. Take a picture of your screen with your widget or dock in it. On KDE Plasma, press the **Print** key.
2. Make a folder called `screenshots` inside your extension, and save the picture there, for example as `dock.png`.
3. Add it to `extension.json`, after `icon`:

```json
"screenshots": ["screenshots/dock.png"],
```

For a good one:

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

- Remove what you don't use, `console.log` and the folder `shots` included
- Leave out permissions you ended up not needing
- Name things so a stranger can follow. We read your code, and so do people who want to learn from it
- Set `license`. It says what others may do with your code. `MIT` means *nearly anything, as long as they mention you*, and it's a good choice if you're not sure
- Say where pictures, fonts and code come from if you didn't make them

Then run the check one last time, and go to [Publishing](publish.md).

```sh
dock-ock ext check
```
