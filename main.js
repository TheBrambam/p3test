// main.js — STUDENT FILE. Loads a model and its texture, then draws it every frame.
import { parseOBJ } from './obj-loader.js';
import {
  loadText, loadImage, showError, getWebGL2Context, resizeCanvasToDisplaySize,
  createProgram, getUniforms, createAttributeBuffer, createIndexBuffer, createTexture,
  OrbitCamera,
} from './helpers.js';

const { mat3, mat4 } = glMatrix;

// Each entry in the model dropdown (index.html) must have a matching key here.
const MODELS = {
  spot:   { obj: 'models/spot.obj',   texture: 'models/spot_texture.png' },
  teapot: { obj: 'models/teapot.obj', texture: 'models/bricks.png' }
};
const ATTRIB = { position: 0, normal: 1, texCoord: 2 };
const BACKGROUND_COLOR = [0.15, 0.15, 0.17, 1.0];
const FALLBACK_COLOR = [1.0, 0.0, 1.0];
const FIELD_OF_VIEW = (45 * Math.PI) / 180;
const TIME_WRAP_SECONDS = 1000;

let gl;
let program;
let uniforms;
let camera;
let currentModel = null;
let latestLoadId = 0;

main().catch(showError);

async function main() {
  const canvas = document.getElementById('canvas');
  gl = getWebGL2Context(canvas);
  gl.enable(gl.DEPTH_TEST);
  // Back-face culling stays OFF because the teapot has open edges.
  const [vertexSource, fragmentSource] = await Promise.all([
    loadText('shaders/basic.vert'),
    loadText('shaders/basic.frag'),
  ]);
  program = createProgram(gl, vertexSource, fragmentSource);
  uniforms = getUniforms(gl, program, [
    'uModel', 'uView', 'uProjection', 'uNormalMatrix',
    'uTexture', 'uHasTexture', 'uFallbackColor', 'uTime',
    // TODO (lighting): add the names of your light and material uniforms here.
  ]);
  camera = new OrbitCamera(canvas);
  const modelSelect = document.getElementById('model-select');
  modelSelect.disabled = true;
  try { await loadModel(modelSelect.value); }
  finally { modelSelect.disabled = false; }
  modelSelect.addEventListener('change', () => {
    loadModel(modelSelect.value).catch(showError);
  });
  document.getElementById('reset-view').addEventListener('click', () => camera.reset());
  // TODO (UI controls): connect your light controls in index.html here.
  requestAnimationFrame(render);
}

async function loadModel(name) {
  const files = MODELS[name];
  if (!files) throw new Error(`No model named "${name}" in MODELS (main.js).`);
  const loadId = ++latestLoadId;
  setStatus(`Loading ${name}…`);
  let objText, image;
  try {
    [objText, image] = await Promise.all([
      loadText(files.obj),
      loadImage(files.texture),
    ]);
  } catch (error) {
    if (loadId === latestLoadId) throw error;
    return;
  }
  if (loadId !== latestLoadId) return;
  const mesh = parseOBJ(objText);
  const newModel = uploadModel(mesh, image);
  if (currentModel) deleteModel(currentModel);
  currentModel = newModel;
  camera.reset();
  document.getElementById('error').hidden = true;
  const triangles = mesh.indices.length / 3;
  const vertices = mesh.positions.length / 3;
  setStatus(`${name}: ${triangles.toLocaleString()} triangles, ${vertices.toLocaleString()} vertices`);
}

/** Copy mesh data and the texture image into GPU memory. */
function uploadModel(mesh, image) {
  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  const buffers = [
    createAttributeBuffer(gl, ATTRIB.position, mesh.positions, 3),
    createAttributeBuffer(gl, ATTRIB.normal, mesh.normals, 3),
    createAttributeBuffer(gl, ATTRIB.texCoord, mesh.uvs, 2),
    createIndexBuffer(gl, mesh.indices),
  ];
  gl.bindVertexArray(null);
  return {
    vao,
    buffers,
    indexCount: mesh.indices.length,
    texture: createTexture(gl, image),
    hasUVs: mesh.hasUVs,
  };
}

/** Free the GPU memory of a model we no longer draw. */
function deleteModel(model) {
  gl.deleteVertexArray(model.vao);
  model.buffers.forEach((buffer) => gl.deleteBuffer(buffer));
  gl.deleteTexture(model.texture);
}

function setStatus(text) {
  document.getElementById('status').textContent = text;
}

function render(timeMs) {
  resizeCanvasToDisplaySize(gl.canvas);
  gl.viewport(0, 0, gl.canvas.width, gl.canvas.height);
  gl.clearColor(...BACKGROUND_COLOR);
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  // --- Matrices ---
  const model = mat4.create();
  const view = camera.getViewMatrix();
  const aspect = gl.canvas.width / gl.canvas.height;
  const projection = mat4.perspective(mat4.create(), FIELD_OF_VIEW, aspect, 0.05, 100);
  const normalMatrix = mat3.normalFromMat4(mat3.create(), model);
  gl.useProgram(program);
  gl.uniformMatrix4fv(uniforms.uModel, false, model);
  gl.uniformMatrix4fv(uniforms.uView, false, view);
  gl.uniformMatrix4fv(uniforms.uProjection, false, projection);
  gl.uniformMatrix3fv(uniforms.uNormalMatrix, false, normalMatrix);
  gl.uniform1f(uniforms.uTime, (timeMs / 1000) % TIME_WRAP_SECONDS);
  // --- Texture ---
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, currentModel.texture);
  gl.uniform1i(uniforms.uTexture, 0);
  gl.uniform1i(uniforms.uHasTexture, currentModel.hasUVs ? 1 : 0);
  gl.uniform3fv(uniforms.uFallbackColor, FALLBACK_COLOR);
  // TODO (lighting): send light and material values to the shaders here,
  // e.g. the camera position from camera.getPosition().
  // TODO (artistic): update any values that change over time here.
  // --- Draw ---
  gl.bindVertexArray(currentModel.vao);
  gl.drawElements(gl.TRIANGLES, currentModel.indexCount, gl.UNSIGNED_INT, 0);
  gl.bindVertexArray(null);
  requestAnimationFrame(render);
}
