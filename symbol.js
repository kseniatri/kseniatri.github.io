(() => {
  const canvas = document.getElementById('symbol');
  const gl = canvas.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: false });
  if (!gl) return;
  const vertex = `
    attribute vec3 position;
    attribute vec3 normal;
    uniform mat3 rotation;
    uniform float aspect;
    varying vec3 n;
    varying vec3 p;
    void main() {
      vec3 v = rotation * position;
      n = rotation * normal;
      p = v;
      float perspective = 4.8 / (4.8 - v.z);
      // The mesh radius is at most 1.405, or 1.47 after perspective.
      // Fit it to the shorter canvas side with room for every rotation.
      float fit = 0.63 * min(1.0, aspect);
      vec2 projected = v.xy * perspective * fit / vec2(aspect, 1.0);
      gl_Position = vec4(projected, -v.z * 0.15, 1.0);
    }`;
  const fragment = `
    precision mediump float;
    varying vec3 n;
    varying vec3 p;
    void main() {
      vec3 N = normalize(n);
      vec3 V = normalize(vec3(0.0,0.0,5.0)-p);
      vec3 L = normalize(vec3(-3.0,5.0,4.0));
      float diffuse = max(dot(N,L),0.0);
      float shine = pow(max(dot(N,normalize(L+V)),0.0),38.0);
      float rim = pow(1.0-max(dot(N,V),0.0),2.5);
      float strip = pow(max(dot(N,normalize(vec3(1.0,0.5,2.5))),0.0),16.0);
      vec3 base = mix(vec3(0.24,0.08,0.59),vec3(0.57,0.32,0.98),diffuse);
      vec3 color = base + vec3(0.72,0.65,1.0)*shine*0.85 + vec3(0.35,0.25,0.65)*strip + vec3(0.26,0.17,0.46)*rim;
      gl_FragColor = vec4(color,1.0);
    }`;
  function shader(type, source) {
    const s = gl.createShader(type);
    gl.shaderSource(s, source);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  }
  let program;
  try {
    program = gl.createProgram();
    gl.attachShader(program, shader(gl.VERTEX_SHADER, vertex));
    gl.attachShader(program, shader(gl.FRAGMENT_SHADER, fragment));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
  } catch { return; }
  gl.useProgram(program);
  const add = (a,b) => a.map((x,i)=>x+b[i]);
  const sub = (a,b) => a.map((x,i)=>x-b[i]);
  const mul = (a,s) => a.map(x=>x*s);
  const norm = a => mul(a,1/Math.hypot(...a));
  const cross = (a,b) => [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const center = t => {
    const r = 0.86 + 0.31*Math.cos(3*t);
    return [r*Math.cos(2*t),r*Math.sin(2*t),0.38*Math.sin(3*t)];
  };
  const positions = [], normals = [], indices = [];
  const rings = 240, sides = 32;
  for (let i=0;i<=rings;i++) {
    const t = i/rings*Math.PI*2;
    const c = center(t);
    const tangent = norm(sub(center(t+0.001),center(t-0.001)));
    const u = norm(cross(tangent,[0,0,1]));
    const v = norm(cross(tangent,u));
    for (let j=0;j<=sides;j++) {
      const a = j/sides*Math.PI*2;
      const n = add(mul(u,Math.cos(a)),mul(v,Math.sin(a)));
      positions.push(...add(c,mul(n,0.235)));
      normals.push(...n);
      if(i<rings && j<sides) {
        const k=i*(sides+1)+j;
        indices.push(k,k+sides+1,k+1,k+1,k+sides+1,k+sides+2);
      }
    }
  }
  function attribute(name, values) {
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(values),gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(program,name);
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc,3,gl.FLOAT,false,0,0);
  }
  attribute('position',positions);
  attribute('normal',normals);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(indices),gl.STATIC_DRAW);
  const rotation = gl.getUniformLocation(program,'rotation');
  const aspect = gl.getUniformLocation(program,'aspect');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  gl.enable(gl.DEPTH_TEST);
  gl.clearColor(0,0,0,0);
  function draw(ms) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.round(canvas.clientWidth*dpr), h = Math.round(canvas.clientHeight*dpr);
    if(w && h) {
      if(canvas.width!==w || canvas.height!==h) {canvas.width=w;canvas.height=h;}
      gl.viewport(0,0,w,h);
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      const y = 0.35 + (reduced.matches ? 0 : ms*0.00032);
      const x = 0.28 + 0.12*Math.sin(y*0.7);
      const cy=Math.cos(y),sy=Math.sin(y),cx=Math.cos(x),sx=Math.sin(x);
      gl.uniformMatrix3fv(rotation,false,new Float32Array([cy,0,-sy,sy*sx,cx,cy*sx,sy*cx,-sx,cy*cx]));
      gl.uniform1f(aspect,w/h);
      gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0);
      canvas.parentElement.classList.add('ready');
    }
    if(!reduced.matches) requestAnimationFrame(draw);
  }
  window.addEventListener('resize',()=>{if(reduced.matches) draw(0);});
  reduced.addEventListener('change',()=>{if(reduced.matches) draw(0); else requestAnimationFrame(draw);});
  requestAnimationFrame(draw);
})();
