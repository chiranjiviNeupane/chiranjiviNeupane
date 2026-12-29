/** Water colour by depth, shared so geometry fades into exactly what is behind it. */
const water = /* glsl */ `
  vec3 waterColor(float d) {
    vec3 c = mix(vec3(.055,.43,.48), vec3(.012,.22,.29), smoothstep(0., .9, d));
    c = mix(c, vec3(.008,.10,.15), smoothstep(.7, 2.3, d));
    return mix(c, vec3(.005,.045,.07), smoothstep(2.1, 4.2, d));
  }
`;
const noise = /* glsl */ `
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
    return mix(mix(hash(i), hash(i + vec2(1,0)), f.x), mix(hash(i + vec2(0,1)), hash(i + vec2(1,1)), f.x), f.y);
  }
`;

export const backdropVertex = /* glsl */ `void main() { gl_Position = vec4(position.xy, 1., 1.); }`;

/** Sky, sun, sea surface, light shafts and drifting particles. */
export const backdropFragment = /* glsl */ `
  uniform vec2 uSize; uniform float uTime, uSurface, uCenter, uReveal;
  ${water}${noise}
  float fbm(vec2 p) { float a = .5, s = 0.; for (int i = 0; i < 5; i++) { s += a * noise(p); p = p * 2.03 + 7.; a *= .5; } return s; }
  void main() {
    vec2 p = vec2(gl_FragCoord.x, uSize.y - gl_FragCoord.y) / uSize.y;
    float t = uTime, sunX = uCenter * uSize.x / uSize.y;
    float wave = (sin(p.x * 5. + t * .7) * .5 + sin(p.x * 11. - t * 1.1) * .25 + noise(vec2(p.x * 9., t * .5)) - .5) * .010;
    float d = p.y - uSurface - wave;
    vec3 col;
    if (d < 0.) {
      float u = -d;
      col = mix(vec3(.99,.79,.58), vec3(.70,.85,.84), smoothstep(0., .38, u));
      col = mix(col, vec3(.40,.67,.73), smoothstep(.32, .75, u));
      float sd = length(vec2(p.x - sunX, u - .2));
      col = mix(col, vec3(1.,.86,.62), exp(-sd * 4.2) * .75);
      float cl = fbm(vec2(p.x * 1.5 + t * .008, u * 7.));
      col = mix(col, vec3(1.,.93,.84), smoothstep(.5, .8, cl) * .55 * smoothstep(.05, .3, u));
      col = mix(col, vec3(1.,.985,.93), smoothstep(.062, .0595, sd));
      float coast = .024 + .035 * fbm(vec2(p.x * 3. + 3., 1.)) * smoothstep(1.5, .2, p.x);
      col = mix(vec3(.47,.62,.65), col, smoothstep(coast - .002, coast + .002, u));
      if (u < .018) {
        float q = u / .018;
        col = mix(vec3(.10,.42,.47), vec3(.62,.70,.64), q);
        col += vec3(1.,.75,.5) * smoothstep(.55, .75, noise(vec2(p.x * 60., q * 5. + t * 1.2))) * .35 * exp(-abs(p.x - sunX) * 4.);
      }
    } else {
      col = waterColor(d);
      float sx = (p.x - sunX) / (1. + d * .5);
      float ray = noise(vec2(sx * 7., t * .12)) * noise(vec2(sx * 17. + 4., t * .2));
      col += vec3(.42,.78,.68) * pow(ray, 1.4) * exp(-d * .95) * exp(-abs(sx) * .7) * .95;
      float caustic = pow(1. - abs(noise(vec2(p.x * 22. + t * .4, d * 50. - t * .3)) * 2. - 1.), 5.);
      col += vec3(.5,.9,.8) * caustic * exp(-d * 26.) * .3;
      for (int i = 0; i < 3; i++) {
        float k = 24. + float(i) * 20.;
        vec2 g = vec2(p.x * k + sin(t * .1 + float(i)), d * k - t * .09 * float(i + 1));
        vec2 id = floor(g);
        vec2 o = vec2(hash(id + 3.), hash(id + 5.)) * .6 + .2;
        col += vec3(.6,.85,.8) * step(.93, hash(id + float(i) * 9.)) * smoothstep(.09, .0, length(fract(g) - o)) * .3;
      }
    }
    // By the seabed the water matches the fog on the ground, so the horizon melts away.
    col = mix(col, waterColor(4.2), uReveal * .9);
    col = mix(col, vec3(.86,.97,.93), (1. - smoothstep(.0008, .0026, abs(d - .001))) * .8);
    col += (hash(gl_FragCoord.xy + fract(t)) - .5) * .018;
    gl_FragColor = vec4(col, 1.);
  }
`;

/** Kinds of solid, passed per instance. */
export const KIND = { plain: 0, building: 1, deck: 2, bright: 3 } as const;

export const solidVertex = /* glsl */ `
  attribute vec3 aColor; attribute vec2 aInfo;
  varying vec3 vWorld, vNormalW, vLocal, vScale, vColor; varying vec2 vInfo;
  void main() {
    mat4 m = modelMatrix * instanceMatrix;
    vec4 w = m * vec4(position, 1.);
    vWorld = w.xyz;
    vScale = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz));
    vNormalW = normalize(mat3(m) * (normal / (vScale * vScale)));
    vLocal = position * vScale;
    vColor = aColor; vInfo = aInfo;
    gl_Position = projectionMatrix * viewMatrix * w;
  }
`;

/** Clay-like planes (top, left and right each get their own tone) plus windows, street glow and the diver's torch. */
export const solidFragment = /* glsl */ `
  uniform float uTime, uViewHeight, uReveal; uniform float uFogStart; uniform vec3 uTorch, uTorchDir;
  varying vec3 vWorld, vNormalW, vLocal, vScale, vColor; varying vec2 vInfo;
  ${water}${noise}
  void main() {
    vec3 n = normalize(vNormalW), col;
    if (vWorld.y > -.05) {
      float sun = max(dot(n, normalize(vec3(.55, .6, .35))), 0.);
      col = vColor * (vec3(.66,.72,.74) + vec3(.62,.44,.26) * sun);
    } else {
      float d = -vWorld.y / uViewHeight;
      float up = max(n.y, 0.), left = max(dot(n, normalize(vec3(-.8, .1, .6))), 0.);
      float daylight = .30 + .70 * exp(-d * .75);
      vec3 cool = mix(vec3(.22,.50,.62), vec3(.52,1.0,.96), exp(-d * .8));
      col = vColor * cool * daylight * (.16 + up * .95 + left * .50);
      float base = vLocal.y + vScale.y * .5;
      if (vInfo.y > .5 && vInfo.y < 1.5) {
        col += vColor * vec3(1.,.56,.22) * exp(-base * mix(1.5, .7, uReveal)) * mix(.42, .85, uReveal);
        col += vColor * vec3(.30,.52,.56) * uReveal * (up * .55 + left * .25);
        if (abs(n.y) < .5) {
          // Pick the horizontal axis of this face from how the local position changes on it.
          vec3 edge = abs(vLocal) / (vScale * .5);
          bool onX = edge.x > edge.z;
          float along = onX ? vLocal.z : vLocal.x, half_ = (onX ? vScale.z : vScale.x) * .5;
          vec2 q = vec2((along + half_) / .27, base / .34), id = floor(q), f = fract(q);
          vec2 aa = fwidth(q) + .001;
          vec2 m = smoothstep(vec2(.26) - aa, vec2(.26) + aa, f) * (1. - smoothstep(vec2(.74) - aa, vec2(.74) + aa, f));
          float inside = step(.12, half_ - abs(along)) * step(.18, vScale.y - base) * step(.2, base);
          float r = hash(id + vInfo.x * 91.7 + (onX ? 17. : 0.) + floor(dot(n, vec3(1.)) + 1.5) * 7.);
          float lit = step(.52, r);
          lit *= r > .985 ? step(.4, noise(vec2(uTime * .7, r * 900.))) : 1.;
          float w = m.x * m.y * inside * (1. - smoothstep(.5, 1.3, max(aa.x, aa.y)));
          col = mix(col, lit > .5 ? mix(vec3(1.,.66,.30), vec3(1.,.93,.74), step(.9, r)) : col * .45, w);
        }
      }
      if (vInfo.y > 1.5 && n.y > .5) {
        float lane = min(abs(vLocal.x), abs(vLocal.z));
        col += vec3(1.,.52,.18) * (exp(-lane * 5.) * .38 + smoothstep(.05, .02, lane) * .5);
      }
      if (vInfo.y > 2.5) col = vColor;
      vec3 ray = vWorld - uTorch; float dist = length(ray); ray /= dist;
      float spot = smoothstep(.90, .985, dot(ray, uTorchDir)) * max(dot(n, -ray), 0.) / (1. + dist * dist * .012);
      col += (vColor * .9 + .1) * vec3(1.,.93,.76) * spot * 1.5;
      float far = distance(vWorld, cameraPosition);
      float fog = 1. - exp(-pow(max(far - uFogStart, 0.) * mix(.031, .017, uReveal), 1.5));
      col = mix(col, waterColor(d), fog);
    }
    gl_FragColor = vec4(col, 1.);
  }
`;

export const lightVertex = /* glsl */ `
  attribute float aSize; uniform float uPixels, uFogStart; varying float vFade;
  void main() {
    vec4 w = modelMatrix * vec4(position, 1.), v = viewMatrix * w;
    gl_Position = projectionMatrix * v;
    gl_PointSize = aSize * uPixels / -v.z;
    vFade = exp(-pow(max(-v.z - uFogStart, 0.) * .02, 1.5)) * smoothstep(-.1, -.8, w.y);
  }
`;
export const lightFragment = /* glsl */ `
  varying float vFade;
  void main() {
    float d = length(gl_PointCoord - .5) * 2.;
    float a = (smoothstep(.22, .10, d) + exp(-d * d * 7.) * .42 * (1. - smoothstep(.8, 1., d))) * vFade;
    gl_FragColor = vec4(mix(vec3(1.,.62,.24), vec3(1.,.95,.80), smoothstep(.3, .0, d)) * a, a);
  }
`;

export const beamVertex = /* glsl */ `
  varying float vAlong; varying vec3 vN, vV;
  void main() {
    vAlong = uv.y; vec4 v = modelViewMatrix * vec4(position, 1.);
    vN = normalize(normalMatrix * normal); vV = normalize(-v.xyz);
    gl_Position = projectionMatrix * v;
  }
`;
export const beamFragment = /* glsl */ `
  varying float vAlong; varying vec3 vN, vV;
  void main() { gl_FragColor = vec4(vec3(1.,.94,.78) * pow(vAlong, 1.8) * pow(abs(dot(normalize(vN), normalize(vV))), 1.3) * .5, 1.); }
`;
