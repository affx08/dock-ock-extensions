# Example: Aurora

*A dock with a shader that moves.*

{{try:dockock.aurora}}

It shows a style from start to finish, and a shader that answers the pointer. [All its files are here]({{repo}}/tree/main/extensions/dockock.aurora).

## The style

{{code:dockock.aurora/extension.json|      "style"|      }}}

It starts from `solid`, because the shader covers the surface anyway. `color` still matters: it's what people see for the moment before the shader is ready, and in small previews.

`wave` was chosen for how icons move, since the light drifts in waves as well. A style works best when its parts have one thing in common.

## The shader

{{code:dockock.aurora/aurora.frag|float curtain|^}}}

A curtain is a soft band around a line that sways. Two sine waves with different lengths make the sway look less regular, and a third with short waves draws the rays.

{{code:dockock.aurora/aurora.frag|void main|^}}}

Three curtains, each slower than the last, over a dark sky. `near` is 1 at the pointer and fades within about 90 pixels, so the light above it brightens. `hover` makes that fade in and out.

The numbers next to `time` are small on purpose. It takes about half a minute for a curtain to sway once.

## Making it yours

Change the three colours and the sky, and give it a new name. That's a new dock. Making it brighter is tempting, but icons have to stay the clearest thing in the dock.
