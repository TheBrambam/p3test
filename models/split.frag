#version 300 es
precision highp float;
in vec3 vWorldPosition,vWorldNormal,vBarycentric;
in vec2 vTexCoord;
in float vFlag;
uniform sampler2D uTexture,uTextureB;
uniform bool uHasTexture;
uniform vec3 uEye,uTint,uDir,uPointPos,uSpotPos,uDirColor,uPointColor,uSpotColor,uAccent,uAccent2;
uniform float uAmbient,uDiffuse,uSpecular,uShine,uDirPower,uPointPower,uSpotPower,uBlend,uAmount,uTime;
out vec4 fragColor;
vec3 baseColor(){return (uHasTexture?mix(texture(uTexture,vTexCoord).rgb,texture(uTextureB,vTexCoord).rgb,uBlend):vec3(1.,0.,1.))*uTint;}
vec3 safeNorm(vec3 x){return x/max(length(x),0.00001);}
vec3 light(vec3 N,vec3 V,vec3 L,vec3 base,vec3 c){float d=max(dot(N,L),0.);float s=d>0.?pow(max(dot(N,safeNorm(L+V)),0.),uShine):0.;return c*(uDiffuse*base*d+vec3(uSpecular*s));}
float atten(float d){return 1./(1.+.2*d+.12*d*d);}
vec3 shade(vec3 base){vec3 N=safeNorm(vWorldNormal),V=safeNorm(uEye-vWorldPosition);vec3 P=uPointPos-vWorldPosition,S=uSpotPos-vWorldPosition;float cone=smoothstep(cos(radians(35.)),cos(radians(20.)),dot(safeNorm(-S),safeNorm(-uSpotPos)));return uAmbient*base+uDirPower*light(N,V,safeNorm(uDir),base,uDirColor)+uPointPower*atten(length(P))*light(N,V,safeNorm(P),base,uPointColor)+uSpotPower*cone*atten(length(S))*light(N,V,safeNorm(S),base,uSpotColor);}
void main(){vec3 N=safeNorm(vWorldNormal),V=safeNorm(uEye-vWorldPosition);float flag=step(.5,vFlag);vec3 L=safeNorm(mix(vec3(-1.,2.,1.),vec3(1.,-1.,1.),flag));vec3 c=mix(uAccent,uAccent2,flag);fragColor=vec4(mix(shade(baseColor()),uAmbient*baseColor()+light(N,V,L,baseColor(),c)*1.5,uAmount),1.);}
