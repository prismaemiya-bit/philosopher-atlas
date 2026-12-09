'use strict';
// A surface of revolution: flat glass, raised bronze rings, bevel and solid edge.
// Keep the CSS mirror visible until the texture has actually been uploaded.
function mountBronzeMirror(button, initialSeries) {
  const canvas = document.createElement('canvas');
  canvas.className = 'bronze';
  canvas.setAttribute('aria-hidden', 'true');
  button.append(canvas);
  const gl = canvas.getContext('webgl', {alpha: true, antialias: true, powerPreference: 'low-power'});
  if (!gl) { canvas.remove(); return; }

  const vertex = `
    attribute vec3 pos, norm;
    attribute vec2 uv;
    uniform vec3 angles;
    varying vec3 n, world;
    varying vec2 tex;
    void main() {
      vec3 c = cos(angles), s = sin(angles);
      mat3 rx = mat3(1.,0.,0., 0.,c.x,s.x, 0.,-s.x,c.x);
      mat3 ry = mat3(c.y,0.,-s.y, 0.,1.,0., s.y,0.,c.y);
      mat3 rz = mat3(c.z,s.z,0., -s.z,c.z,0., 0.,0.,1.);
      mat3 rot = ry * rx * rz;
      n = rot * norm;
      world = rot * pos;
      tex = uv;
      float perspective = 1. - world.z * .23;
      gl_Position = vec4(world.xy * .91, -world.z * .25, perspective);
    }`;

  const fragment = `
    precision mediump float;
    varying vec3 n, world;
    varying vec2 tex;
    uniform sampler2D face;
    uniform float charge;
    uniform float sweep;
    uniform float dimmed;
    void main() {
      vec3 N = normalize(n);
      vec3 L = normalize(vec3(-.52 + .28 * sin(sweep), .68 + .18 * cos(sweep * .8), 1.32));
      vec3 L2 = normalize(vec3(.65, -.45, .95));
      vec3 V = normalize(vec3(0., 0., 4.) - world);
      float r = length(tex - .5) * 2.;
      vec3 color = texture2D(face, tex).rgb;
      float metal = smoothstep(.60, .68, r);
      float edge = smoothstep(.95, .995, r);
      color = mix(color, vec3(.58, .40, .21), edge * .48);
      float key = .76 + .30 * max(0., dot(N, L)) + .10 * max(0., dot(N, L2)) * metal;
      vec3 H = normalize(L + V);
      float spec = pow(max(0., dot(N, H)), mix(108., 40., metal));
      float skim = pow(1. - max(0., dot(N, V)), 2.8);
      float ringWave = exp(-abs(r - (.66 - .44 * charge)) * 18.) * .72 + max(0., .65 - r) * .26 * charge;
      vec3 lit = color * key
        + vec3(1., .86, .60) * (spec * (.22 + .28 * metal) + skim * .24)
        + mix(vec3(.56, .89, .84), vec3(1., .86, .52), charge * .55) * ringWave * charge;
      float gray = dot(lit, vec3(.3, .58, .12));
      lit = mix(lit, vec3(gray) * .82, dimmed * .55);
      gl_FragColor = vec4(lit, 1.);
    }`;

  function compile(type, source) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) { gl.deleteShader(shader); return null; }
    return shader;
  }
  const vert = compile(gl.VERTEX_SHADER, vertex), frag = compile(gl.FRAGMENT_SHADER, fragment);
  if (!vert || !frag) { canvas.remove(); return; }
  const program = gl.createProgram();
  gl.attachShader(program, vert);
  gl.attachShader(program, frag);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) { canvas.remove(); return; }
  gl.useProgram(program);
  gl.deleteShader(vert);
  gl.deleteShader(frag);

  const profile = [
    [0, .046], [.60, .046], [.65, .054], [.69, .086], [.73, .059],
    [.91, .059], [.955, .098], [.982, .087], [1, .042], [1, -.052], [.972, -.082], [0, -.082]
  ];
  const vertices = [], indices = [], segments = 96;
  profile.forEach(([r, z], ring) => {
    const prev = profile[Math.max(0, ring - 1)], next = profile[Math.min(profile.length - 1, ring + 1)];
    const dr = next[0] - prev[0], dz = next[1] - prev[1], len = Math.hypot(dr, dz) || 1;
    for (let i = 0; i <= segments; i++) {
      const a = i * Math.PI * 2 / segments, x = Math.cos(a), y = Math.sin(a);
      vertices.push(r * x, r * y, z, -dz / len * x, -dz / len * y, dr / len, .5 + .488 * r * x, .5 - .488 * r * y);
      if (ring && i) {
        const b = ring * (segments + 1) + i, a0 = b - segments - 2;
        indices.push(a0, a0 + 1, b, b, a0 + segments + 1, a0);
      }
    }
  });

  const vb = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, vb);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vertices), gl.STATIC_DRAW);
  for (const [name, count, offset] of [['pos', 3, 0], ['norm', 3, 12], ['uv', 2, 24]]) {
    const at = gl.getAttribLocation(program, name);
    gl.enableVertexAttribArray(at);
    gl.vertexAttribPointer(at, count, gl.FLOAT, false, 32, offset);
  }
  const ib = gl.createBuffer();
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(indices), gl.STATIC_DRAW);

  const texture = gl.createTexture();
  const angles = gl.getUniformLocation(program, 'angles');
  const chargeUniform = gl.getUniformLocation(program, 'charge');
  const sweepUniform = gl.getUniformLocation(program, 'sweep');
  const dimmedUniform = gl.getUniformLocation(program, 'dimmed');
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.enable(gl.DEPTH_TEST);
  gl.clearColor(0, 0, 0, 0);

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let ready = false, visible = false, raf = 0, last = -1000;
  let held = 0, turn = 0, dragPitch = 0, dragYaw = 0, chargeSmooth = 0;

  function render(now) {
    raf = 0;
    if (!ready || !visible || document.hidden || document.querySelector('.shell')?.inert) return;
    const pressed = button.classList.contains('dragging');
    const targetTurn = (parseFloat(button.style.getPropertyValue('--angle')) || 0) * Math.PI / 180;
    const targetPitch = (parseFloat(button.style.getPropertyValue('--tilt-x')) || 0) * Math.PI / 180;
    const targetYaw = (parseFloat(button.style.getPropertyValue('--tilt-y')) || 0) * Math.PI / 180;
    const targetCharge = parseFloat(button.style.getPropertyValue('--charge')) || 0;
    const settling = !pressed && (held > .006 || Math.abs(turn) > .002 || Math.abs(dragYaw) > .002 || chargeSmooth > .005);

    if (pressed || settling || now - last >= 33 || reduced.matches) {
      const dt = Math.min(.05, Math.max(.008, (now - last) / 1000));
      const follow = 1 - Math.exp(-dt * (pressed ? 22 : 11));
      held += ((pressed ? 1 : 0) - held) * follow;
      turn += (targetTurn - turn) * follow;
      dragPitch += (targetPitch - dragPitch) * follow;
      dragYaw += (targetYaw - dragYaw) * follow;
      chargeSmooth += (targetCharge - chargeSmooth) * follow;

      const wave = reduced.matches ? 0 : Math.sin(now * .00112);
      const idlePitch = reduced.matches ? .04 : (.045 + .145 * Math.cos(now * .00086));
      const idleYaw = reduced.matches ? -.12 : wave * .42;
      const idleRoll = reduced.matches ? 0 : Math.sin(now * .00064) * .065;

      const pitch = idlePitch * (1 - held * .78) + dragPitch;
      const yaw = idleYaw * (1 - held * .82) + dragYaw;
      const roll = reduced.matches ? turn * .5 : idleRoll * (1 - held) + turn;

      const px = Math.max(1, Math.round(canvas.clientWidth * Math.min(1.8, devicePixelRatio || 1)));
      if (canvas.width !== px || canvas.height !== px) {
        canvas.width = canvas.height = px;
        gl.viewport(0, 0, px, px);
      }
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniform3f(angles, pitch, yaw, roll);
      gl.uniform1f(chargeUniform, chargeSmooth);
      gl.uniform1f(sweepUniform, reduced.matches ? .4 : now * .0013);
      gl.uniform1f(dimmedUniform, button.classList.contains('is-empty') ? 1 : 0);
      gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0);
      last = now;
    }
    if (!reduced.matches || pressed || settling) raf = requestAnimationFrame(render);
  }

  function wake() {
    if (!raf && ready && visible && !document.hidden) raf = requestAnimationFrame(render);
  }
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) wake();
  });
  observer.observe(button);
  document.addEventListener('visibilitychange', wake);
  reduced.addEventListener('change', wake);
  window.addEventListener('resize', wake);
  button.addEventListener('pointerdown', wake);
  canvas.addEventListener('webglcontextlost', () => {
    ready = false;
    cancelAnimationFrame(raf);
    raf = 0;
    button.classList.remove('has-depth');
  });

  let loadedSeries;
  function setArt(series) {
    if (loadedSeries === series) { wake(); return; }
    loadedSeries = series;
    ready = false;
    button.classList.remove('has-depth');
    const image = new Image();
    image.onload = () => {
      if (loadedSeries !== series) return;
      try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image); }
      catch { return; }
      ready = true;
      button.classList.add('has-depth');
      wake();
    };
    image.src = mirrorArt(series);
  }
  setArt(initialSeries);
  return {wake, setArt};
}
