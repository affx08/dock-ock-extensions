# Get set up

You need three things: Dock-Ock, a text editor and a terminal. This page gets them ready and explains the few commands you'll use.

If you don't have Dock-Ock yet, [get it first](install.md).

## 1. A text editor

Any editor that saves plain text will do. **Kate** is made by KDE and may already be on your computer. **VS Code** works too. Both colour your code, which makes mistakes easier to spot.

A word processor such as LibreOffice Writer won't work, because it saves more than the text.

## 2. A terminal

A terminal is a window where you type a command and press Enter, and the computer answers in text. On KDE Plasma it's called **Konsole**. Open the application launcher, type `konsole` and press Enter.

These are all the commands you need to find your way:

| Type this | What it does |
| --- | --- |
| `mkdir my-extensions` | Makes a folder called `my-extensions` |
| `cd my-extensions` | Goes into that folder |
| `cd ..` | Goes back out, to the folder around it |
| `ls` | Lists what's in the folder you're in |

A terminal is always *in* a folder, and commands work on what's in it. A new terminal starts in your home folder.

Three things that help:

- Press **Tab** after a few letters of a name, and the terminal finishes it for you.
- Press **Ctrl+C** to stop a command that keeps running.
- In Konsole, copy with **Ctrl+Shift+C** and paste with **Ctrl+Shift+V**.

## 3. Dock-Ock

Start Dock-Ock, so that you see it on your screen. Then type this in the terminal:

```sh
dock-ock ext
```

It answers with a list of its commands:

```txt
Make widgets and docks for the Dock-Ock marketplace.

  dock-ock ext new <folder> [--dock]   Start a new widget, or a dock with --dock
  dock-ock ext dev [folder]            Run it in your dock and reload it when you save
  dock-ock ext check [folder]          Check it against the marketplace rules
  ...
```

If you see that list, you're ready. If it says *command not found*, close the terminal, open a new one and try again. If that doesn't help, type the full address of the program instead. For a copy installed only for you, that's `~/.local/bin/dock-ock`.

When a guide shows `<folder>` or `[folder]`, type the name of your folder there, without the brackets. Square brackets mean you may leave it out.

## 4. A place for your work

Make one folder for everything you'll build, and go into it:

```sh
mkdir my-extensions
cd my-extensions
```

You'll do this `cd` each time you open a new terminal.

## What you don't need

You don't need Dock-Ock's source code, a compiler, or Qt's developer tools. You need a GitHub account only when you want to publish. Docks with a [shader](dock-shaders.md) need one extra tool, and that page tells you how to get it.

## Next

{{links:first-dock|Easiest: change some words in a file, no code;qml|New to code? Learn the little you need;first-widget|Written code before? Go straight to a widget}}
