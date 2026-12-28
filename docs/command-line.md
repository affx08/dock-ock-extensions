# Command line

All the tools come with Dock-Ock. You type them in a terminal, and [Get set up](setup.md) explains how.

Words in `<these>` stand for something you fill in. What's in `[these]` can be left out: without a folder, a command uses the one you're in.

## dock-ock ext new

```sh
dock-ock ext new <folder>           # a widget
dock-ock ext new <folder> --dock    # a dock
```

## dock-ock ext dev

```sh
dock-ock ext dev [folder]
```

Runs the extension in your dock, and reloads it whenever you save. It shows what your code logs with `console.log`, warnings, and errors with their line. A widget is added to your dock, and a dock style is applied. Both are undone when you press Ctrl+C.

What the widget stores while you develop is kept for next time.

## dock-ock ext check

```sh
dock-ock ext check [folder]
```

Compares the extension with the marketplace's rules. *Must fix* stops it from being accepted. *Advice* is something a reviewer will ask about.

## dock-ock ext shot

```sh
dock-ock ext shot [folder] --light --edge left --pref place=Lisbon --wait 4000 --out pictures
```

| Option | What it does | Normally |
| --- | --- | --- |
| `--light`, `--dark` | The theme | dark |
| `--edge` | `bottom`, `left` or `right` | `bottom` |
| `--pref key=value` | Sets a preference. Repeat it for more | the defaults |
| `--wait` | Milliseconds to wait first, for widgets that load data | `1500` |
| `--out` | Where to save | `shots` |

Every widget is drawn, tile and panel. It ends with an error if one draws nothing.

## dock-ock ext pack

```sh
dock-ock ext pack [folder]
```

Makes a `.dockext` file with everything in the folder. You don't need it to publish. It's handy for checking what your extension weighs.
