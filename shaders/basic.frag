#version 300 es
// basic.frag — STUDENT FILE. Decides the color of each pixel.
// Right now: the texture color only, with no lighting at all.
precision highp float;

in vec2 vTexCoord;
in vec3 vWorldNormal;
in vec3 vWorldPosition;

uniform sampler2D uTexture;
uniform bool uHasTexture;
uniform vec3 uFallbackColor;
uniform float uTime;

out vec4 fragColor;

void main() {
  vec3 baseColor = uHasTexture ? texture(uTexture, vTexCoord).rgb : uFallbackColor;

  // TODO (lighting, texturing, material)

  fragColor = vec4(baseColor, 1.0);
}
