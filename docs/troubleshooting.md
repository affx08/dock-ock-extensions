# When something goes wrong

Something breaks for everyone, all the time. The computer nearly always tells you where to look.

## First, find the message

Run your extension with `dock-ock ext dev`, and look at that terminal. Mistakes are listed there. If one stops your widget from loading at all, its tile turns into your extension's icon with a small orange exclamation mark. A message looks like this:

```txt
problem   Tile.qml:25 Api.Lable is not a type
```

Read it in three parts:

| Part | What it tells you |
| --- | --- |
| `Tile.qml` | The file |
| `25` | The line. Sometimes a second number follows, which is the place in that line |
| `Api.Lable is not a type` | What's wrong. Here, `Label` is misspelled |

If there are several messages, begin with the first. The others are often caused by it. Fix it, save, and look again.

`dock-ock ext check` doesn't replace this. It checks your files against the marketplace's rules, but it doesn't run your code.

## Can't find it?

- **Undo** until it works again, then put the changes back one at a time.
- **Switch lines off** by putting `//` in front of them. When the message goes away, you've found the line.
- **Look at a value** with `console.log("count is", count)`. It appears in the terminal.
- **Start from something that works.** `dock-ock ext new` gives you a fresh widget in a second.

## Messages from your code

| You see | What to do |
| --- | --- |
| *… is not a type* | The name is misspelled, or the `import` line it needs is missing at the top |
| *Expected token `}'* | A `}` is missing somewhere above that line |
| *Unable to assign [undefined] to …* | The value doesn't exist. Usually a misspelled property or `id` |
| *Cannot assign to non-existent property* | That thing has no property with this name. Check the spelling, and whether it belongs to something else |
| *… is not defined* | Nothing has this name. Give the item an `id`, or check how you wrote it |
| *Cannot override FINAL property* | You named a property like one every item has, such as `left`, `top` or `scale`. Choose another name |
| *module … is not installed* or *can't be imported* | Only the modules in [the API overview](api.md) can be used |
| *This isn't valid JSON* | A comma, quote or bracket is missing or too many in `extension.json` |

## Messages from the commands

| You see | What to do |
| --- | --- |
| *command not found* | See [Get set up](setup.md) |
| *Start Dock-Ock first, then run this again* | `ext dev` shows your work in the running dock. Start the dock, then try again |
| *That folder doesn't exist* | You're in another folder. `ls` shows what's here, `cd` takes you elsewhere |
| *… already exists*, from `ext new` | There's a folder with that name. Choose another name |
| *drew nothing*, from `ext shot` | The file didn't load, or everything in it has no size. Give your top item `anchors.fill: parent` |

## No message, but it isn't right

| What you notice | What's going on |
| --- | --- |
| I saved, and nothing changed | Check that `ext dev` is still running and that you saved the file in that folder |
| A number doesn't follow | You wrote `=` where you needed `:`. After `width = 10`, the rule that was there is gone |
| The value from storage doesn't change | Reading happens once. Listen for changes, as in [Api.Storage](api-storage.md) |
| My panel is tiny or empty | Set `implicitWidth` and `implicitHeight` on `Api.Panel`, not `width` and `height` |
| I can't type in my panel | Set `takesKeyboard: true` |
| Text is blurry or the wrong size | Size it from `widget.size`, and don't use `scale` to enlarge it |
| My colours look wrong in the light theme | Use [`Api.Theme`](api-theme.md), or check `Api.Theme.dark` |
| A request fails at once | The site isn't in `permissions`. Write it exactly as it is in the address. If the site sends you on to another one, list that too |
| `XMLHttpRequest` can't open my JSON file | Local files can't be read this way. Put the data in a `.js` file, as in [What's in the folder](folder.md) |
| `openLink`, `launchApp` or `copy` does nothing | They only work just after a click or a key press |

## Shaders

| You see | What to do |
| --- | --- |
| The shader doesn't compile | The message names the line. If it's about `qsb`, see [Shaders for docks](dock-shaders.md) |
| It shows the wrong colours | A name or type in the `uniform` block doesn't match the table |

## Still stuck

[Ask us on GitHub]({{repo}}/issues/new?template=question.yml). No question is too small. Say what you wanted to happen and what happened instead, and paste your code and what `dock-ock ext dev` printed.

If Dock-Ock itself is what broke, [report the bug]({{repo}}/issues/new?template=bug.yml).
