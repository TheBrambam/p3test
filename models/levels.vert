#version 300 es
layout(location=0) in vec3 aPosition;
layout(location=1) in vec3 aNormal;
layout(location=2) in vec2 aTexCoord;
layout(location=3) in vec3 aBarycentric;
layout(location=4) in float aFlag;
uniform mat4 uModel,uView,uProjection;
uniform mat3 uNormalMatrix;
out vec3 vWorldPosition,vWorldNormal,vBarycentric;
out vec2 vTexCoord;
out float vFlag;
void main(){vec4 p=uModel*vec4(aPosition,1.);vWorldPosition=p.xyz;vWorldNormal=uNormalMatrix*aNormal;vTexCoord=aTexCoord;vBarycentric=aBarycentric;vFlag=aFlag;gl_Position=uProjection*uView*p;}
