# Example: Sticky note

*A panel with a shape of its own that takes the keyboard.*

![A sticky note open above the dock](shot:dockock.sticky-note)

The smallest complete widget here: about 80 lines in all. [All its code is here]({{repo}}/tree/main/extensions/dockock.sticky-note).

## No glass

{{code:dockock.sticky-note/Panel.qml|Api.Panel {|    implicitHeight}}

`glass: false` removes the glass, so the panel can be a yellow square. `takesKeyboard: true` lets it receive typing.

## Saving as you type

{{code:dockock.sticky-note/Panel.qml|                Component.onCompleted|                onTextChanged}}

There's no save button, because a panel can close at any moment. `loaded` makes sure that putting the saved text in doesn't count as typing. The limit of 100,000 characters keeps it well inside [storage](api-storage.md).

## The tile is the note

{{code:dockock.sticky-note/Tile.qml|        Text {|        }}}

The tile shows the note's own words, small. You can't read much of it, but you can tell a shopping list from a phone number. While the note is empty there are three faint lines instead, so it still looks like a note.

## The colour is a preference

{{code:dockock.sticky-note/extension.json|      "preferences"|      ]}}

The border and the lower half are the same colour, a little darker, so any colour someone picks looks right.
