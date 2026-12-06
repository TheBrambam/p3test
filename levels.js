import {parseOBJ} from './obj-loader.js';
import {loadText,loadImage,showError,getWebGL2Context,resizeCanvasToDisplaySize,createProgram,getUniforms,createAttributeBuffer,createTexture,OrbitCamera} from './helpers.js';
const {mat4,mat3}=glMatrix;
const $=id=>document.getElementById(id), level=Number(document.body.dataset.level);
const names=['lit','black','vertex','bary','split'];
const paths={ceramic:'models/ceramic.png',bricks:'models/bricks.png',spot:'models/spot_texture.png'};
const modelPaths={teapot:'models/teapot.obj',spot:'models/spot.obj'};
const uniformNames='uModel uView uProjection uNormalMatrix uTexture uTextureB uHasTexture uEye uTint uDir uPointPos uSpotPos uDirColor uPointColor uSpotColor uAccent uAccent2 uAmbient uDiffuse uSpecular uShine uDirPower uPointPower uSpotPower uBlend uAmount uTime'.split(' ');
const scenes=[{name:'Ceramic sunrise',fx:'lit',a:'default',b:'ceramic'},{name:'Neon ink',fx:'black',a:'spot',b:'ceramic'},{name:'Triangular confetti',fx:'vertex',a:'ceramic',b:'bricks'},{name:'Electric seams',fx:'bary',a:'bricks',b:'ceramic'},{name:'Two-tone eclipse',fx:'split',a:'ceramic',b:'spot'}];
let gl,camera,mesh=null,modelName='teapot',requestId=0,programs={},textures={},time=0,last=null,paused=false,pointer=[0,0];
const number=(id,fallback)=>$(id)?Number($(id).value):fallback;
const value=(id,fallback)=>$(id)?.value??fallback;
const enabled=id=>$(id)?.checked??true;
const rgb=(id,fallback)=>{const s=value(id,fallback);return [1,3,5].map(i=>parseInt(s.slice(i,i+2),16)/255);};
const vector=(id,defaults)=>Array.from('XYZ',(a,i)=>number(id+a,defaults[i]));
const textureKey=k=>k==='default'?(modelName==='spot'?'spot':'ceramic'):k;
async function main(){
 const canvas=$('canvas');gl=getWebGL2Context(canvas);gl.enable(gl.DEPTH_TEST);camera=new OrbitCamera(canvas);
 const vs=await loadText('shaders/levels.vert');
 // Compile each fragment shader exactly once. Never compile during rendering.
 await Promise.all((level>=3?names:['lit']).map(async name=>{const program=createProgram(gl,vs,await loadText(`shaders/${name}.frag`));programs[name]={program,u:getUniforms(gl,program,uniformNames)};}));
 await Promise.all(Object.entries(paths).map(async ([key,path])=>{textures[key]=createTexture(gl,await loadImage(path));}));
 $('model-select').disabled=true;try{await changeModel($('model-select').value);}finally{$('model-select').disabled=false;}
 $('model-select').addEventListener('change',()=>changeModel($('model-select').value).catch(showError));
 $('reset-view').addEventListener('click',()=>camera.reset());
 document.querySelectorAll('input[type=range]').forEach(input=>input.addEventListener('input',()=>{input.previousElementSibling.value=input.value;}));
 if(level===4){
  canvas.addEventListener('pointermove',e=>{const r=canvas.getBoundingClientRect();pointer=[(e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2];});
  let down;canvas.addEventListener('pointerdown',e=>{down=[e.clientX,e.clientY];});canvas.addEventListener('pointerup',e=>{if(down&&e.button===0&&Math.hypot(e.clientX-down[0],e.clientY-down[1])<5)next();down=null;});
  $('next').onclick=next;$('pause').onclick=()=>{paused=!paused;$('pause').textContent=paused?'Resume show':'Pause show';};
  window.addEventListener('keydown',e=>{if(e.code==='Space'&&!e.repeat&&!e.target.closest?.('input,select,textarea,button,a,[contenteditable]')){e.preventDefault();next();}});
 }
 requestAnimationFrame(render);
}
function next(){time=(Math.floor(time/6)+1)*6;}
async function changeModel(name){
 const ticket=++requestId;$('status').textContent='Loading '+name+'…';
 let source;try{source=parseOBJ(await loadText(modelPaths[name]));}catch(e){if(ticket===requestId)throw e;return;}if(ticket!==requestId)return;
 // Expand indexed geometry: each triangle needs its own three barycentric basis vectors.
 const count=source.indices.length,positions=new Float32Array(count*3),normals=new Float32Array(count*3),uvs=new Float32Array(count*2),bary=new Float32Array(count*3),flags=new Float32Array(count);
 for(let i=0;i<count;i++){const j=source.indices[i];positions.set(source.positions.subarray(j*3,j*3+3),i*3);normals.set(source.normals.subarray(j*3,j*3+3),i*3);uvs.set(source.uvs.subarray(j*2,j*2+2),i*2);bary[i*3+i%3]=1;flags[i]=source.positions[j*3]>=0?1:0;}
 const vao=gl.createVertexArray();gl.bindVertexArray(vao);const buffers=[positions,normals,uvs,bary,flags].map((a,i)=>createAttributeBuffer(gl,i,a,[3,3,2,3,1][i]));gl.bindVertexArray(null);
 if(mesh){gl.deleteVertexArray(mesh.vao);mesh.buffers.forEach(b=>gl.deleteBuffer(b));}mesh={vao,buffers,count,hasUVs:source.hasUVs};modelName=name;camera.reset();$('error').hidden=true;$('status').textContent=`${name}: ${(count/3).toLocaleString()} triangles`;
}
function render(ms){
 const dt=last===null?0:Math.min(.1,(ms-last)/1000);last=ms;if(!paused)time+=dt*number('speed',1);
 const scene=scenes[Math.floor(time/6)%scenes.length], phase=time%6;
 const fx=level===4?scene.fx:level===3?value('effect','lit'):'lit';
 const {program,u}=programs[fx];
 resizeCanvasToDisplaySize(gl.canvas);gl.viewport(0,0,gl.canvas.width,gl.canvas.height);gl.clearColor(.08,.10,.14,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(program);
 const m=mat4.create(),view=camera.getViewMatrix(),proj=mat4.perspective(mat4.create(),Math.PI/4,gl.canvas.width/Math.max(1,gl.canvas.height),.05,100);
 gl.uniformMatrix4fv(u.uModel,false,m);gl.uniformMatrix4fv(u.uView,false,view);gl.uniformMatrix4fv(u.uProjection,false,proj);gl.uniformMatrix3fv(u.uNormalMatrix,false,mat3.normalFromMat4(mat3.create(),m));
 const f=(key,v)=>gl.uniform1f(u[key],v),v=(key,a)=>gl.uniform3fv(u[key],a);
 v('uEye',camera.getPosition());v('uTint',rgb('tint','#ffffff'));v('uDir',vector('dir',[1,2,1.5]));v('uPointPos',level===4?[3*pointer[0]+Math.sin(time),2*pointer[1]+1.5,2.5]:vector('point',[-2,1.5,2]));v('uSpotPos',level===4?[2*Math.cos(time),2.5,2*Math.sin(time)]:vector('spot',[1,2.5,-2]));
 v('uDirColor',rgb('dirColor','#fff1d9'));v('uPointColor',rgb('pointColor','#bfd9ff'));v('uSpotColor',rgb('spotColor','#ffccaa'));
 v('uAccent',level===4?[.6+.4*Math.sin(time),.15,.8]:rgb('accent','#ff37b8'));v('uAccent2',rgb('accent2','#24e5ff'));
 f('uAmbient',number('ambient',.22));f('uDiffuse',number('diffuse',.9));f('uSpecular',number('specular',.55));f('uShine',number('shine',40));
 for(const [key,id,defaultPower] of [['uDirPower','dir',.85],['uPointPower','point',1.3],['uSpotPower','spot',1.5]])f(key,enabled(id+'On')?number(id+'Power',defaultPower):0);
 f('uAmount',level===4?number('amount',.5)*(.55+.45*Math.sin(time*2)**2):number('amount',.35));f('uTime',time%1000);
 const a=textureKey(level===4?scene.a:value('texA','default')),b=textureKey(level===4?scene.b:value('texB','bricks'));
 f('uBlend',level===4?(1-Math.cos(phase*Math.PI/3))/2:number('blend',0));
 gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,textures[a]);gl.uniform1i(u.uTexture,0);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,textures[b]);gl.uniform1i(u.uTextureB,1);gl.uniform1i(u.uHasTexture,mesh.hasUVs?1:0);
 gl.bindVertexArray(mesh.vao);gl.drawArrays(gl.TRIANGLES,0,mesh.count);gl.bindVertexArray(null);
 if(level===4){const text=`${scene.name} · ${Math.floor(phase)+1}/6 seconds${paused?' · paused':''}`;if($('scene').textContent!==text)$('scene').textContent=text;}
 requestAnimationFrame(render);
}
main().catch(showError);
