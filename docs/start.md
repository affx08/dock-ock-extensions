# Make something for Dock-Ock

You can make two things:

- **A widget** lives in the dock: a small tile, with a panel that rises from it if you want one. You write it in QML, and it can look like anything.
- **A dock** changes how the whole dock looks and moves. You describe it in a settings file. No code is needed, though you can add a shader.

Both are folders with an `extension.json` inside. One folder can hold several widgets and docks.

{{links:first-widget|Fifteen minutes with a text editor;first-dock|No code, or just a little;resources|Starter folders, icon template, checklists;api|Everything a widget can read and do}}

## What you need

- Dock-Ock, running on KDE Plasma 6 with Wayland
- A text editor
- A GitHub account, when you want to publish

You don't need Dock-Ock's source code, a compiler, or Qt's developer tools. Shaders are the one exception: they need Qt's `qsb` tool, and [Shaders for docks](dock-shaders.md) says how to get it.

## How it goes

1. Create a folder with `dock-ock ext new`.
2. Run it in your own dock with `dock-ock ext dev`. It reloads when you save a file.
3. Check it with `dock-ock ext check`.
4. Send it in. We run it, look at it, and tell you what we think. Once it's approved, it appears in everyone's marketplace.

## Good to know

- Every extension runs in its own closed-off process. If yours crashes, the dock carries on and restarts it.
- A widget can't read files, start programs or go online unless it says so in `extension.json`, and people see that list before they install. [Permissions](permissions.md) has the details.
- Your extension stays yours. You choose its license.

If you've never written QML, begin with a dock. If you've written any JavaScript, begin with a widget: QML will look familiar within minutes.
