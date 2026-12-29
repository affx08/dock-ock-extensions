# Make something for Dock-Ock

Anyone can add to Dock-Ock, also if you've never written code. These guides start from nothing and take you, one step at a time, to something other people can install.

You can make two things:

- **A dock** changes how the whole dock looks and moves. You describe it with words like `"shape": "islands"`. There's no code in it.
- **A widget** is a small tile in the dock, such as a timer or the weather. It can open a panel when you click it. You write it in QML, a language made for describing what's on a screen.

Either one is a folder with a few text files in it. That folder is called an **extension**.

To run what you make, you need [Dock-Ock itself](install.md). You can read the guides and design a dock in the [playground](../playground/) without it.

## Where to begin

Follow these in order. Skip what you already know.

1. [Get set up](setup.md). A text editor, a terminal, and the few commands you need.
2. [Your first dock](first-dock.md). Change words in a file and watch your dock change.
3. [QML from zero](qml.md). The bit of code that widgets need, explained from the first line.
4. [Your first widget](first-widget.md). Count your glasses of water, with a ring that fills up.
5. [Get it ready](prepare.md) and [publish it](publish.md), so others can use it.

If you've written JavaScript or QML before, go from step 1 to step 4.

## How the work goes

It's always the same four steps, for a dock and for a widget:

| Step | What you type | What happens |
| --- | --- | --- |
| Start | `dock-ock ext new water-count` | You get a folder with something small that already works |
| Try | `dock-ock ext dev water-count` | It runs in your own dock, and changes each time you save |
| Check | `dock-ock ext check water-count` | Dock-Ock tells you what still has to be fixed |
| Share | | You send it to us. We try it, read it and answer you. Then it's in the [marketplace](../marketplace/) |

## What you can't break

- Trying things out is safe. Your work leaves the dock when you stop, and the dock goes back to how it was.
- Every extension runs on its own, apart from everything else. If yours crashes, the dock carries on.
- A widget can't read files, start programs or go online unless it says so, and people see that before they install it. [Permissions](permissions.md) has the details.

What you make stays yours. You choose its license, which says what others may do with it.

## Find your way

{{links:drawing|Make widgets: one guide for each thing you may want to do;example-note|Learn from examples: real widgets, explained piece by piece;api|Look it up: everything a widget can read and do;troubleshooting|Help: when something goes wrong}}

Press `/` on any page to search.
