#version 300 es
// basic.vert — STUDENT FILE. Transforms each vertex and passes data to the fragment shader.
layout(location = 0) in vec3 aPosition;
layout(location = 1) in vec3 aNormal;
layout(location = 2) in vec2 aTexCoord;

uniform mat4 uModel;
uniform mat4 uView;
uniform mat4 uProjection;
uniform mat3 uNormalMatrix;

out vec2 vTexCoord;
out vec3 vWorldNormal;
out vec3 vWorldPosition;

void main() {
  vec4 worldPosition = uModel * vec4(aPosition, 1.0);
  vTexCoord = aTexCoord;
  vWorldNormal = uNormalMatrix * aNormal;
  vWorldPosition = worldPosition.xyz;
  gl_Position = uProjection * uView * worldPosition;
}
