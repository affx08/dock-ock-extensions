# When something goes wrong

Run `dock-ock ext dev` first. Most answers are in what it prints.

| You see | What's going on |
| --- | --- |
| *Start Dock-Ock first, then run this again* | `ext dev` shows your work in the running dock. Start the dock, then try again |
| The tile is a grey placeholder | Your code stopped with an error. Its tooltip and `ext dev` say what and where |
| *drew nothing* from `ext shot` | The file didn't load, or everything in it has no size. Give your top item `anchors.fill: parent` |
| *Cannot override FINAL property* | You named a property like one every item has, such as `left`, `top` or `scale`. Choose another name |
| *module … is not installed* or *can't be imported* | Only the modules in [Tiles and panels](widgets.md) can be used |
| A request fails at once | The site isn't in `permissions`. Write it exactly as it is in the address. If the site sends you on to another one, list that too |
| `XMLHttpRequest` can't open my JSON file | Local files can't be read this way. Put the data in a `.js` file |
| `openLink`, `launchApp` or `copy` does nothing | They only work just after a click or a key press |
| I can't type in my panel | Set `takesKeyboard: true` |
| My panel is tiny or empty | Set `implicitWidth` and `implicitHeight` on `Api.Panel`, not `width` and `height` |
| Text is blurry or the wrong size in the dock | Size it from `widget.size`, and don't use `scale` to enlarge it |
| My colours look wrong in the light theme | Use `Api.Theme`, or check `Api.Theme.dark` |
| The shader doesn't compile | The message names the line. If it's about `qsb`, see [Shaders for docks](dock-shaders.md) |
| The shader shows the wrong colours | A name or type in the `uniform` block doesn't match the table |

## Still stuck

Ask in the [marketplace's issues]({{repo}}/issues). Say what you expected and what happened, and paste what `dock-ock ext dev` printed.
