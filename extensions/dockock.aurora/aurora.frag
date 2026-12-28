#version 440
// Three slow curtains of light over a night sky. The pointer brightens the curtain above it.
layout(location = 0) in vec2 qt_TexCoord0;
layout(location = 0) out vec4 fragColor;
layout(std140, binding = 0) uniform buf {
    mat4 qt_Matrix;
    float qt_Opacity;
    vec2 size;
    vec2 pointer;
    float hover;
    float time;
};

float curtain(vec2 uv, float speed, float wavelength, float height)
{
    float edge = height + 0.18 * sin(uv.x * wavelength + time * speed) + 0.10 * sin(uv.x * wavelength * 2.3 - time * speed * 1.7);
    float rays = 0.75 + 0.25 * sin(uv.x * 60.0 + time * speed * 3.0 + 4.0 * sin(uv.x * 7.0));
    return smoothstep(edge + 0.45, edge, uv.y) * smoothstep(edge - 0.5, edge, uv.y) * rays;
}

void main()
{
    vec2 uv = vec2(qt_TexCoord0.x * max(size.x / 420.0, 0.6), qt_TexCoord0.y);
    vec3 sky = mix(vec3(0.02, 0.07, 0.12), vec3(0.03, 0.14, 0.18), qt_TexCoord0.y);
    float near = hover * exp(-pow((qt_TexCoord0.x * size.x - pointer.x) / 90.0, 2.0));
    vec3 light = vec3(0.10, 0.95, 0.62) * curtain(uv, 0.22, 3.1, 0.42)
               + vec3(0.10, 0.62, 0.92) * curtain(uv + 1.7, 0.16, 4.3, 0.58) * 0.8
               + vec3(0.62, 0.28, 0.92) * curtain(uv + 3.1, 0.12, 2.2, 0.30) * 0.7;
    fragColor = vec4(sky + light * (0.45 + 0.35 * near), 1.0) * qt_Opacity;
}
