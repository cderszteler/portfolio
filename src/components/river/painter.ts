import {type Basin, type Layout, footprint} from './layout'
import {SHEET, SPRITES} from './atlas'

/** A ring on the water: where, when it started (s), and how strong. */
export type Ripple = { x: number, y: number, t: number, k: number }

export type Boat = { x: number, y: number, angle: number, w: number }

export type Frame = {
  time: number
  /** The slice of the page the canvas covers, in root coordinates. */
  top: number
  height: number
  night: number
  ripples: Ripple[]
  /** Pointer position and how present it is (0..1), for the flowers to lean away from. */
  pointer: [number, number, number]
  boat: Boat | null
}

export type Theme = 'day' | 'night'
type Images = { water: TexImageSource, shallows: TexImageSource, sprites: TexImageSource }

export const MAX_RIPPLES = 16

/** World pixels per repeat of each texture. */
const TILE = { water: 300, shallows: 150 }
/** How fast the water runs, in px/s. */
const FLOW = 24

const NOISE = /* glsl */ `
float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}
float fbm(vec2 p) { return noise(p) * .55 + noise(p * 2.13 + 7.1) * .3 + noise(p * 4.7 + 3.3) * .15; }
`

const VERTEX = /* glsl */ `#version 300 es
in vec2 a_pos;
in vec4 a_data;
uniform vec4 u_view;
out vec2 v_world;
out vec4 v_data;
void main() {
  v_world = a_pos;
  v_data = a_data;
  gl_Position = vec4((a_pos.x - u_view.x) / u_view.z * 2. - 1., 1. - (a_pos.y - u_view.y) / u_view.w * 2., 0, 1);
}`

// a_data: running water (across px, along px, across -1..1, fade 0..1); still water (x, y, 0..1 from the middle, 0).
const WATER = /* glsl */ `#version 300 es
precision highp float;
in vec2 v_world;
in vec4 v_data;
uniform sampler2D u_waterDay, u_waterNight, u_shallowsDay, u_shallowsNight;
uniform float u_time, u_night;
uniform vec4 u_ripples[${MAX_RIPPLES}];
uniform int u_rippleCount;
out vec4 o;
${NOISE}
void main() {
  bool running = v_data.w > 0.;
  float edge = abs(v_data.z);

  // Rings from the pointer, the boat and the spring.
  vec2 push = vec2(0);
  float crest = 0.;
  for (int i = 0; i < ${MAX_RIPPLES}; i++) {
    if (i >= u_rippleCount) break;
    vec4 r = u_ripples[i];
    float age = u_time - r.z;
    if (age < 0. || age > 2.6) continue;
    vec2 d = v_world - r.xy;
    float dist = length(d);
    float k = (dist - 3. - age * (34. + 24. * r.w)) / (4.5 + age * 5.);
    float env = exp(-k * k) * pow(1. - age / 2.6, 2.) * r.w;
    push += d / max(dist, .001) * sin(k * 2.6) * env * 3.2;
    crest += env * smoothstep(-.3, .9, sin(k * 2.6 + 1.3));
  }
  // A slow wobble, so the paint looks wet rather than slid along.
  push += (vec2(fbm(v_world * .03 + u_time * .21), fbm(v_world * .03 - u_time * .17 + 9.)) - .5) * 5.;

  // The painting's strokes lie along the current, as streaks do on running water.
  vec2 surface = running
    ? vec2(v_data.y - u_time * ${FLOW}., v_data.x)
    : v_world + vec2(sin(u_time * .11) * 9., u_time * 2.5);
  vec2 uv = (surface + push) / (running ? vec2(${TILE.water * 1.5}., ${TILE.water}.) : vec2(${TILE.water}.));
  vec3 deep = mix(texture(u_waterDay, uv).rgb, texture(u_waterNight, uv).rgb, u_night);

  // The pebbles stay put while the surface runs over them, bent by it.
  float lum = dot(deep, vec3(.3, .55, .15));
  vec2 bend = vec2(dFdx(lum), dFdy(lum)) * 34. + push * 1.4;
  vec2 suv = (v_world + bend) / ${TILE.shallows}.;
  vec3 shallow = mix(texture(u_shallowsDay, suv).rgb, texture(u_shallowsNight, suv).rgb, u_night);

  float n = fbm(v_world * .045);
  float shore = smoothstep(running ? .5 : .3, .96, edge + (n - .5) * .3);
  vec3 col = mix(deep, mix(shallow, deep, .35), shore * .6);
  col *= 1. - smoothstep(.86, 1., edge) * .12;
  // A touch paler by day, to sit on the paper like the hero's river does.
  col = mix(col, vec3(.8, .87, .92), .16 * (1. - u_night));
  col += crest * mix(vec3(1., .96, .86), vec3(.72, .84, 1.), u_night) * .5;

  // Glints like the ones on the river in the painting: a bright point with a cross of light.
  vec2 sp = surface / 22.;
  vec2 cell = floor(sp);
  float h = hash(cell + 3.1);
  if (h < .14) {
    vec2 c = (vec2(hash(cell + 1.7), hash(cell + 9.2)) - .5) * .55;
    vec2 q = (fract(sp) - .5 - c) * 22.;
    float twinkle = pow(max(0., sin(u_time * (1.1 + h * 11.) + h * 40.)), 9.);
    float star = exp(-abs(q.x) * .9) * exp(-abs(q.y) * .2) + exp(-abs(q.y) * .9) * exp(-abs(q.x) * .2);
    float glint = (star * .65 + exp(-dot(q, q) * .3)) * twinkle * (1. - shore * .4);
    col += glint * mix(vec3(1., .92, .72), vec3(.85, .92, 1.), u_night) * 1.15;
  }

  float alpha = 1. - smoothstep(.94, 1.03, edge + (fbm(v_world * .11) - .5) * .12);
  if (running) alpha *= v_data.w;
  o = vec4(col * alpha, alpha);
}`

// a_data: (0 at the water .. 1 at the far edge, px along the bank, px from the water, 0)
// The banks are a loose wash of meadow green, deepest at the water and
// feathering out into the paper the way the hero's meadow does; the painted
// flowers and stones standing on it carry the detail.
const MEADOW = /* glsl */ `#version 300 es
precision highp float;
in vec2 v_world;
in vec4 v_data;
uniform float u_night, u_time;
out vec4 o;
${NOISE}
void main() {
  float t = v_data.x;
  float s = v_data.y;
  float d = v_data.z;
  float wash = fbm(vec2(s * .018, d * .03) + 3.);
  float dab = noise(vec2(s * .09, d * .11)) * .6 + noise(vec2(s * .23 + 7., d * .26)) * .4;
  float k = clamp(wash * .7 + dab * .45 + t * .25 - .3, 0., 1.);
  vec3 day = mix(mix(vec3(.47, .6, .3), vec3(.66, .74, .37), smoothstep(0., .55, k)), vec3(.86, .85, .55), smoothstep(.55, 1., k));
  vec3 night = mix(mix(vec3(.05, .12, .16), vec3(.1, .2, .25), smoothstep(0., .55, k)), vec3(.2, .32, .37), smoothstep(.55, 1., k));
  vec3 col = mix(day, night, u_night);
  col *= mix(.82, 1., smoothstep(0., .3, t));

  // Feather out unevenly; the pigment gathers a little at the edge of the wash, as watercolour does.
  float reach = .62 + (wash - .5) * .7 + (dab - .5) * .18;
  float body = 1. - smoothstep(reach - .45, reach, t);
  float rim = exp(-pow((t - reach + .08) / .07, 2.)) * .18;
  float inner = smoothstep(0., .1, t + (dab - .5) * .12);
  float a = clamp(body * .78 + rim * body, 0., 1.) * inner;
  col *= 1. - rim * .6;
  o = vec4(col * a, a);
}`

const SPRITE_VERTEX = /* glsl */ `#version 300 es
in vec2 a_pos;
in vec4 a_data;
in vec3 a_base;
uniform vec4 u_view;
uniform float u_time;
uniform vec3 u_pointer;
out vec2 v_uv;
out float v_alpha;
void main() {
  vec2 pos = a_pos;
  if (a_data.z > 0.) {
    float wind = sin(u_time * 1.1 + a_data.w) * 1.5 + sin(u_time * 2.3 + a_data.w * 1.7) * .6;
    vec2 d = a_base.xy - u_pointer.xy;
    float near = u_pointer.z * exp(-dot(d, d) / 5200.);
    pos.x += (wind + sign(d.x + .01) * near * 10.) * a_data.z;
  }
  v_uv = a_data.xy;
  v_alpha = a_base.z;
  gl_Position = vec4((pos.x - u_view.x) / u_view.z * 2. - 1., 1. - (pos.y - u_view.y) / u_view.w * 2., 0, 1);
}`

const SPRITE = /* glsl */ `#version 300 es
precision highp float;
in vec2 v_uv;
in float v_alpha;
uniform sampler2D u_spritesDay, u_spritesNight;
uniform float u_night;
out vec4 o;
void main() {
  o = mix(texture(u_spritesDay, v_uv), texture(u_spritesNight, v_uv), u_night) * v_alpha;
}`

type Program = { program: WebGLProgram, uniforms: Record<string, WebGLUniformLocation | null> }
type Range = { first: number, count: number, mode: number }

function compile(gl: WebGL2RenderingContext, vertex: string, fragment: string, attributes: string[]): Program {
  const program = gl.createProgram()!
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const shader = gl.createShader(type)!
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader) ?? 'shader')
    gl.attachShader(program, shader)
  }
  attributes.forEach((name, i) => gl.bindAttribLocation(program, i, name))
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) ?? 'link')
  const uniforms: Program['uniforms'] = {}
  const count = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS) as number
  for (let i = 0; i < count; i++) {
    const name = gl.getActiveUniform(program, i)!.name.replace(/\[0]$/, '')
    uniforms[name] = gl.getUniformLocation(program, name)
  }
  return { program, uniforms }
}

/** Where the course crosses into a basin, as an angle round it. */
function mouth(layout: Layout, basin: Basin, fromEnd: boolean) {
  const { pts } = layout.c
  const order = fromEnd ? [...pts.keys()].reverse() : [...pts.keys()]
  for (const i of order) {
    const [x, y] = pts[i]
    if (Math.hypot((x - basin.x) / basin.rx, (y - basin.y) / basin.ry) > 1) return Math.atan2((y - basin.y) / basin.ry, (x - basin.x) / basin.rx)
  }
  return Math.PI / 2
}

const inBasin = (b: Basin, x: number, y: number, grow = 0) => Math.hypot((x - b.x) / (b.rx + grow), (y - b.y) / (b.ry + grow))

/** Draws the brook with WebGL2: water, meadow banks, stones and flowers, and the boat. */
export class Painter {
  private gl: WebGL2RenderingContext
  private water: Program
  private meadow: Program
  private sprite: Program
  private buffers: WebGLBuffer[] = []
  private vaos: WebGLVertexArrayObject[] = []
  private waterRanges: Range[] = []
  private meadowRanges: Range[] = []
  private decorCount = 0
  private boatBuffer: WebGLBuffer | null = null
  private boatVao: WebGLVertexArrayObject | null = null
  private textures: Partial<Record<`${keyof Images}-${Theme}`, WebGLTexture>> = {}
  private layout: Layout | null = null
  private ripples = new Float32Array(MAX_RIPPLES * 4)
  readonly ready = { day: false, night: false }

  constructor(private canvas: HTMLCanvasElement) {
    const gl = canvas.getContext('webgl2', { premultipliedAlpha: true, alpha: true, antialias: true })
    if (!gl) throw new Error('webgl2')
    this.gl = gl
    this.water = compile(gl, VERTEX, WATER, ['a_pos', 'a_data'])
    this.meadow = compile(gl, VERTEX, MEADOW, ['a_pos', 'a_data'])
    this.sprite = compile(gl, SPRITE_VERTEX, SPRITE, ['a_pos', 'a_data', 'a_base'])
  }

  /** Upload one theme's textures. Until both are in, the missing one borrows the other. */
  setTheme(theme: Theme, images: Images) {
    const gl = this.gl
    for (const [name, image] of Object.entries(images) as [keyof Images, TexImageSource][]) {
      const texture = gl.createTexture()!
      gl.bindTexture(gl.TEXTURE_2D, texture)
      const sprites = name === 'sprites'
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, sprites)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image)
      gl.generateMipmap(gl.TEXTURE_2D)
      const wrap = sprites ? gl.CLAMP_TO_EDGE : gl.REPEAT
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
      const old = this.textures[`${name}-${theme}`]
      if (old) gl.deleteTexture(old)
      this.textures[`${name}-${theme}`] = texture
    }
    this.ready[theme] = true
  }

  setLayout(layout: Layout) {
    const gl = this.gl
    this.layout = layout
    this.buffers.forEach((b) => gl.deleteBuffer(b))
    this.vaos.forEach((v) => gl.deleteVertexArray(v))
    this.buffers = []
    this.vaos = []
    const { c, half, bw, source, pond } = layout
    const last = c.pts.length - 1

    // Running water, from the spring to the pond, fading into both.
    const water: number[] = []
    const waterRanges: Range[] = []
    const fade = (i: number) => {
      const [x, y] = c.pts[i]
      const a = inBasin(source, x, y)
      const b = inBasin(pond, x, y)
      return Math.min(1, Math.max(0, (Math.min(a, b) - .5) / .32))
    }
    let first = 0
    while (first < last && inBasin(source, ...c.pts[first]) < .55) first++
    let end = last
    while (end > first && inBasin(pond, ...c.pts[end]) < .55) end--
    for (let i = first; i <= end; i++) {
      const [x, y] = c.pts[i]
      const [nx, ny] = c.nrm[i]
      const h = half[i] + 1.5
      const f = Math.max(.001, fade(i))
      water.push(x + nx * h, y + ny * h, h, c.len[i], 1, f)
      water.push(x - nx * h, y - ny * h, -h, c.len[i], -1, f)
    }
    waterRanges.push({ first: 0, count: (end - first + 1) * 2, mode: gl.TRIANGLE_STRIP })
    for (const basin of [source, pond]) {
      const start = water.length / 6
      water.push(basin.x, basin.y, basin.x, basin.y, 0, 0)
      const steps = 56
      for (let k = 0; k <= steps; k++) {
        const a = k / steps * Math.PI * 2
        const r = 1 + Math.sin(a * 3 + basin.x) * .04 + Math.sin(a * 7 + basin.y) * .025
        const x = basin.x + Math.cos(a) * basin.rx * r
        const y = basin.y + Math.sin(a) * basin.ry * r
        water.push(x, y, x, y, 1, 0)
      }
      waterRanges.push({ first: start, count: steps + 2, mode: gl.TRIANGLE_FAN })
    }
    this.vaos.push(this.upload(water, [2, 4]))
    // Still water first, so the running water flows into it rather than under its rim.
    this.waterRanges = [...waterRanges.slice(1), waterRanges[0]]

    // Meadow along both banks, and round the spring and the pond.
    const meadow: number[] = []
    const meadowRanges: Range[] = []
    const overlap = 4
    for (const side of [1, -1]) {
      const start = meadow.length / 6
      let count = 0
      for (let i = 0; i <= last; i++) {
        const [x, y] = c.pts[i]
        if (inBasin(source, x, y) < .82 || inBasin(pond, x, y) < .82) continue
        const [nx, ny] = c.nrm[i]
        const inner = half[i] - overlap
        const outer = half[i] + bw * (1.7 + Math.sin(c.len[i] * .013 + side) * .3)
        meadow.push(x + nx * side * inner, y + ny * side * inner, 0, c.len[i], 0, 0)
        meadow.push(x + nx * side * outer, y + ny * side * outer, 1, c.len[i], outer - inner, 0)
        count += 2
      }
      meadowRanges.push({ first: start, count, mode: gl.TRIANGLE_STRIP })
    }
    const rings: [Basin, number][] = [[source, mouth(layout, source, false)], [pond, mouth(layout, pond, true)]]
    for (const [basin, gapAt] of rings) {
      const start = meadow.length / 6
      const gap = Math.asin(Math.min(.95, (layout.rw / 2) / basin.rx)) * .9
      const steps = 64
      for (let k = 0; k <= steps; k++) {
        const a = gapAt + gap + (Math.PI * 2 - gap * 2) * k / steps
        const r = 1 + Math.sin(a * 3 + basin.x) * .04
        const cx = Math.cos(a)
        const cy = Math.sin(a)
        const reach = bw * (1.85 + Math.sin(a * 2 + basin.y) * .3)
        const along = a * (basin.rx + basin.ry) / 2
        meadow.push(basin.x + cx * (basin.rx * r - overlap), basin.y + cy * (basin.ry * r - overlap), 0, along, 0, 0)
        meadow.push(basin.x + cx * (basin.rx * r + reach), basin.y + cy * (basin.ry * r + reach), 1, along, reach + overlap, 0)
      }
      meadowRanges.push({ first: start, count: (steps + 1) * 2, mode: gl.TRIANGLE_STRIP })
    }
    this.vaos.push(this.upload(meadow, [2, 4]))
    this.meadowRanges = meadowRanges

    // Stones and flowers.
    const decor: number[] = []
    for (const d of layout.decor) this.quad(decor, d.sprite, footprint(d), d.sway, d.phase, d.x, d.y, 1, false)
    this.decorCount = decor.length / 9
    this.vaos.push(this.upload(decor, [2, 4, 3]))

    if (!this.boatBuffer) {
      this.boatBuffer = gl.createBuffer()
      this.boatVao = this.vaoFor(this.boatBuffer, [2, 4, 3])
    }
  }

  /** Two triangles for a sprite; `flip` mirrors it upside down (for reflections). */
  private quad(out: number[], name: keyof typeof SPRITES, box: { x: number, y: number, w: number, h: number },
    sway: number, phase: number, baseX: number, baseY: number, alpha: number, flip: boolean, angle = 0, pivot?: [number, number]) {
    const s = SPRITES[name]
    const u0 = s.x / SHEET.w
    const u1 = (s.x + s.w) / SHEET.w
    let v0 = s.y / SHEET.h
    let v1 = (s.y + s.h) / SHEET.h
    if (flip) [v0, v1] = [v1, v0]
    const corners: [number, number, number, number, number][] = [
      [box.x, box.y, u0, v0, sway], [box.x + box.w, box.y, u1, v0, sway],
      [box.x, box.y + box.h, u0, v1, 0], [box.x + box.w, box.y + box.h, u1, v1, 0],
    ]
    if (angle && pivot) {
      const cos = Math.cos(angle)
      const sin = Math.sin(angle)
      for (const corner of corners) {
        const dx = corner[0] - pivot[0]
        const dy = corner[1] - pivot[1]
        corner[0] = pivot[0] + dx * cos - dy * sin
        corner[1] = pivot[1] + dx * sin + dy * cos
      }
    }
    for (const k of [0, 1, 2, 2, 1, 3]) {
      const [x, y, u, v, w] = corners[k]
      out.push(x, y, u, v, w, phase, baseX, baseY, alpha)
    }
  }

  private vaoFor(buffer: WebGLBuffer, sizes: number[]) {
    const gl = this.gl
    const vao = gl.createVertexArray()!
    gl.bindVertexArray(vao)
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    const stride = sizes.reduce((a, b) => a + b, 0) * 4
    let at = 0
    sizes.forEach((size, i) => {
      gl.enableVertexAttribArray(i)
      gl.vertexAttribPointer(i, size, gl.FLOAT, false, stride, at)
      at += size * 4
    })
    gl.bindVertexArray(null)
    return vao
  }

  private upload(data: number[], sizes: number[]) {
    const gl = this.gl
    const buffer = gl.createBuffer()!
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW)
    this.buffers.push(buffer)
    return this.vaoFor(buffer, sizes)
  }

  private bind(program: Program, units: [string, keyof Images][], night: number) {
    const gl = this.gl
    units.forEach(([uniform, name], unit) => {
      gl.activeTexture(gl.TEXTURE0 + unit * 2)
      gl.bindTexture(gl.TEXTURE_2D, this.textures[`${name}-day`] ?? this.textures[`${name}-night`] ?? null)
      gl.uniform1i(program.uniforms[`${uniform}Day`], unit * 2)
      gl.activeTexture(gl.TEXTURE0 + unit * 2 + 1)
      gl.bindTexture(gl.TEXTURE_2D, this.textures[`${name}-night`] ?? this.textures[`${name}-day`] ?? null)
      gl.uniform1i(program.uniforms[`${uniform}Night`], unit * 2 + 1)
    })
    gl.uniform1f(program.uniforms.u_night, night)
  }

  render(frame: Frame) {
    const gl = this.gl
    const layout = this.layout
    if (!layout || (!this.ready.day && !this.ready.night)) return
    const { width, height } = this.canvas
    gl.viewport(0, 0, width, height)
    gl.clearColor(0, 0, 0, 0)
    gl.clear(gl.COLOR_BUFFER_BIT)
    gl.enable(gl.BLEND)
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
    const view = [0, frame.top, layout.w, frame.height] as const

    // Water.
    const w = this.water
    gl.useProgram(w.program)
    gl.uniform4f(w.uniforms.u_view, ...view)
    gl.uniform1f(w.uniforms.u_time, frame.time)
    this.bind(w, [['u_water', 'water'], ['u_shallows', 'shallows']], frame.night)
    const count = Math.min(MAX_RIPPLES, frame.ripples.length)
    frame.ripples.slice(-count).forEach((r, i) => this.ripples.set([r.x, r.y, r.t, r.k], i * 4))
    gl.uniform4fv(w.uniforms.u_ripples, this.ripples)
    gl.uniform1i(w.uniforms.u_rippleCount, count)
    gl.bindVertexArray(this.vaos[0])
    for (const r of this.waterRanges) gl.drawArrays(r.mode, r.first, r.count)

    // Meadow.
    const m = this.meadow
    gl.useProgram(m.program)
    gl.uniform4f(m.uniforms.u_view, ...view)
    gl.uniform1f(m.uniforms.u_time, frame.time)
    this.bind(m, [], frame.night)
    gl.bindVertexArray(this.vaos[1])
    for (const r of this.meadowRanges) gl.drawArrays(r.mode, r.first, r.count)

    // Boat, then the stones and flowers on the banks.
    const s = this.sprite
    gl.useProgram(s.program)
    gl.uniform4f(s.uniforms.u_view, ...view)
    gl.uniform1f(s.uniforms.u_time, frame.time)
    gl.uniform3f(s.uniforms.u_pointer, ...frame.pointer)
    this.bind(s, [['u_sprites', 'sprites']], frame.night)
    if (frame.boat && this.boatBuffer) {
      const { x, y, angle, w: bw } = frame.boat
      const sprite = SPRITES.boat
      const bh = bw * sprite.h / sprite.w
      const top = y - bh * sprite.anchor
      const boat: number[] = []
      // Its reflection first, squashed and faint, then the boat itself.
      this.quad(boat, 'boat', { x: x - bw / 2, y: y - 1, w: bw, h: bh * .5 }, 0, 0, x, y, .2, true, angle * .6, [x, y])
      this.quad(boat, 'boat', { x: x - bw / 2, y: top, w: bw, h: bh }, 0, 0, x, y, 1, false, angle, [x, y])
      gl.bindBuffer(gl.ARRAY_BUFFER, this.boatBuffer)
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(boat), gl.DYNAMIC_DRAW)
      gl.bindVertexArray(this.boatVao)
      gl.drawArrays(gl.TRIANGLES, 0, 12)
    }
    gl.bindVertexArray(this.vaos[2])
    gl.drawArrays(gl.TRIANGLES, 0, this.decorCount)
    gl.bindVertexArray(null)
  }

  dispose() {
    const gl = this.gl
    this.buffers.forEach((b) => gl.deleteBuffer(b))
    this.vaos.forEach((v) => gl.deleteVertexArray(v))
    if (this.boatBuffer) gl.deleteBuffer(this.boatBuffer)
    if (this.boatVao) gl.deleteVertexArray(this.boatVao)
    Object.values(this.textures).forEach((t) => t && gl.deleteTexture(t))
    ;[this.water, this.meadow, this.sprite].forEach((p) => gl.deleteProgram(p.program))
  }
}
