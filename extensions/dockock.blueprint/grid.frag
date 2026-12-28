#version 440
// Drawing-board paper: a fine grid, with a stronger line every fifth square.
layout(location = 0) in vec2 qt_TexCoord0;
layout(location = 0) out vec4 fragColor;
layout(std140, binding = 0) uniform buf {
    mat4 qt_Matrix;
    float qt_Opacity;
    vec2 size;
    vec4 color;
};

// 1 on the first pixel of every square, across and down.
float lines(vec2 p, float square)
{
    vec2 at = mod(floor(p), square);
    return min(at.x, at.y) < 0.5 ? 1.0 : 0.0;
}

void main()
{
    vec2 p = qt_TexCoord0 * size;
    float mark = max(lines(p, 8.0) * 0.10, lines(p, 40.0) * 0.24);
    fragColor = vec4(mix(color.rgb, vec3(1.0), mark), 1.0) * qt_Opacity;
}
