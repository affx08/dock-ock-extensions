# Shaders for docks

A shader draws the dock's surface: every pixel, as often as the screen refreshes. The dock still cuts it to shape and adds the border, glow and shadow.

This is the hardest thing you can make here, and no dock needs one. It's written in GLSL, a language of its own. If you've never used it, start with the example below, change one number at a time, and read [The Book of Shaders](https://thebookofshaders.com/) alongside.

## What you need

Dock-Ock compiles your shader with Qt's `qsb` tool. Install it once:

| System | Command |
| --- | --- |
| Arch | `sudo pacman -S qt6-shadertools` |
| Fedora | `sudo dnf install qt6-qtshadertools` |
| Ubuntu, KDE neon | `sudo apt install qt6-shader-baker` |

People who install your dock don't need it. The marketplace compiles it for them.

## A first shader

Put this in `waves.frag` and add `"shader": "waves.frag"` to your `style`. Run `dock-ock ext dev`, and it compiles again whenever you save.

```glsl
#version 440
layout(location = 0) in vec2 qt_TexCoord0;
layout(location = 0) out vec4 fragColor;
layout(std140, binding = 0) uniform buf {
    mat4 qt_Matrix;
    float qt_Opacity;
    vec2 size;
    float time;
    vec4 color;
    vec4 accent;
};

void main()
{
    vec2 p = qt_TexCoord0 * size;
    float wave = 0.5 + 0.5 * sin(p.x * 0.03 + time + sin(p.y * 0.08));
    vec3 c = mix(color.rgb, accent.rgb, wave * 0.35);
    fragColor = vec4(c, 1.0) * qt_Opacity;
}
```

## What the dock tells you

Add the ones you use to the `uniform` block, with these exact names and types. Keep `qt_Matrix` and `qt_Opacity` first.

| Name | Type | What it is |
| --- | --- | --- |
| `size` | `vec2` | The dock's size in pixels |
| `pointer` | `vec2` | Where the pointer is, measured from the dock's top left corner |
| `hover` | `float` | 1 while the pointer is on the dock, 0 when it isn't, and in between while it changes |
| `time` | `float` | Seconds, for movement |
| `dark` | `float` | 1 in the dark theme, 0 in the light one |
| `color`, `color2` | `vec4` | The colours from your style |
| `accent` | `vec4` | The person's highlight colour |

`qt_TexCoord0` runs from 0 to 1 across the dock, starting at the top left.

## Keep it light

The dock is always on, so its shader is too.

- Leave `time` out if nothing moves. The dock then only draws when something changes, which uses almost no power.
- Move slowly. A dock that catches the eye while someone is reading gets removed.
- Avoid long loops. If you need noise, two or three layers are plenty.
- Colours must be multiplied by their alpha. For a solid surface, end with alpha `1.0` and multiply by `qt_Opacity`, as above.
- With the `islands` shape your shader runs once for each island, and `size` is the size of that island.
